import { useEffect, useState } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { listen } from '@tauri-apps/api/event'
import { ScreenshotOverlay } from './components/ScreenshotOverlay'
import { ImageEditor } from './components/ImageEditor'
import { RecordingControls } from './components/RecordingControls'
import './App.css'
import './styles/ImageEditor.css'

function App() {
  const [status, setStatus] = useState<string>('Ready')
  const [screenshotPath, setScreenshotPath] = useState<string | null>(null)
  const [isCapturing, setIsCapturing] = useState(false)
  const [showOverlay, setShowOverlay] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingPath, setRecordingPath] = useState<string | null>(null)
  const [showRecordOverlay, setShowRecordOverlay] = useState(false)
  const [isConvertingVideo, setIsConvertingVideo] = useState(false)

  // Show overlay for region selection
  const handleScreenshot = async () => {
    console.log('📸 Opening screenshot overlay')
    setShowOverlay(true)
  }

  // Capture screenshot with specified region
  const handleCapture = async (rect: { x: number; y: number; width: number; height: number }) => {
    try {
      setIsCapturing(true)
      setStatus('Capturing...')
      setShowOverlay(false)

      console.log('📸 Capturing region:', rect)

      // Call backend command with region coordinates
      const filePath = await invoke<string>('capture_screenshot', {
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
      })

      setScreenshotPath(filePath)
      setStatus('Screenshot captured!')
      console.log('Screenshot saved to:', filePath)
    } catch (error) {
      setStatus(`Error: ${error}`)
      console.error('Screenshot failed:', error)
      setShowOverlay(false)
    } finally {
      setIsCapturing(false)
    }
  }

  const handleCancelOverlay = () => {
    console.log('📸 Screenshot cancelled')
    setShowOverlay(false)
    setStatus('Cancelled')
  }

  // Editor handlers
  const handleEditStart = () => {
    console.log('✏️ Opening image editor')
    setIsEditing(true)
  }

  const handleEditorSave = (canvas: HTMLCanvasElement) => {
    console.log('💾 Saving edited image')
    // Convert canvas to blob and download
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `quicktake-edited-${Date.now()}.png`
        link.click()
        URL.revokeObjectURL(url)
      }
    }, 'image/png')
    setStatus('Image saved!')
    setIsEditing(false)
    setScreenshotPath(null)
  }

  const handleEditorCancel = () => {
    console.log('✕ Cancelled editing')
    setIsEditing(false)
  }

  // Recording handlers
  const handleStartRecording = async () => {
    console.log('📹 Opening recording region overlay')
    setShowRecordOverlay(true)
  }

  const handleRecordingRegionSelected = async (rect: { x: number; y: number; width: number; height: number }) => {
    try {
      setShowRecordOverlay(false)
      setIsRecording(true)
      setStatus('Recording...')
      console.log('📹 Starting video recording:', rect)

      // Start recording
      await invoke('start_recording', {
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
        audioDeviceId: 0, // Use default microphone
      })

      console.log('✓ Recording started')
    } catch (error) {
      setStatus(`Error: ${error}`)
      console.error('Failed to start recording:', error)
      setIsRecording(false)
    }
  }

  const handleStopRecording = async () => {
    try {
      setIsRecording(false)
      setIsConvertingVideo(true)
      setStatus('Converting video to MP4...')
      console.log('📹 Stopping recording and converting...')

      const videoPath = await invoke<string>('stop_recording')
      setRecordingPath(videoPath)
      setStatus('Video recording complete!')
      setIsConvertingVideo(false)

      console.log('✓ Video saved:', videoPath)
    } catch (error) {
      setStatus(`Error: ${error}`)
      console.error('Failed to stop recording:', error)
      setIsRecording(false)
      setIsConvertingVideo(false)
    }
  }

  const handleRecordingCancel = () => {
    console.log('📹 Recording cancelled')
    setShowRecordOverlay(false)
    setStatus('Cancelled')
  }

  useEffect(() => {
    // Listen for screenshot hotkey event from backend
    const unlistenScreenshot = listen<void>('screenshot_triggered', async () => {
      console.log('🎯 Screenshot hotkey triggered!')
      await handleScreenshot()
    })

    // Listen for record hotkey event
    const unlistenRecord = listen<void>('record_triggered', async () => {
      console.log('📹 Record hotkey triggered!')
      if (isRecording) {
        await handleStopRecording()
      } else {
        await handleStartRecording()
      }
    })

    // Keyboard shortcuts (if hotkeys not registered via Rust)
    const handleKeyDown = (event: KeyboardEvent) => {
      // Cmd+Shift+1: Screenshot
      if (event.metaKey && event.shiftKey && event.key === '!') {
        event.preventDefault()
        handleScreenshot()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      unlistenScreenshot.then(f => f())
      unlistenRecord.then(f => f())
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return (
    <div className="app">
      {showOverlay && (
        <ScreenshotOverlay
          onCapture={handleCapture}
          onCancel={handleCancelOverlay}
        />
      )}

      {showRecordOverlay && (
        <ScreenshotOverlay
          mode="recording"
          onCapture={handleRecordingRegionSelected}
          onCancel={handleRecordingCancel}
        />
      )}

      <h1>🎥 QuickTake</h1>

      {isRecording ? (
        <RecordingControls onStop={handleStopRecording} />
      ) : isConvertingVideo ? (
        <div className="capture-panel">
          <p className="status">Status: {status}</p>
        </div>
      ) : recordingPath ? (
        <div className="capture-panel">
          <p className="status">✓ Video saved: {recordingPath}</p>
          <button
            onClick={() => setRecordingPath(null)}
            className="capture-button"
          >
            Start New Recording
          </button>
        </div>
      ) : isEditing && screenshotPath ? (
        <ImageEditor
          imagePath={screenshotPath}
          onSave={handleEditorSave}
          onCancel={handleEditorCancel}
        />
      ) : screenshotPath ? (
        <div className="screenshot-viewer">
          <h2>Screenshot Preview</h2>
          <div className="image-container">
            <img
              src={`tauri://localhost/${screenshotPath.replace(/^\//, '')}`}
              alt="Screenshot"
              className="screenshot-image"
            />
          </div>
          <p className="file-path">Saved: {screenshotPath}</p>
          <div className="viewer-actions">
            <button onClick={handleEditStart} className="edit-button">✏️ Edit</button>
            <button onClick={() => setScreenshotPath(null)} className="secondary-button">Take Another</button>
          </div>
        </div>
      ) : (
        <div className="capture-panel">
          <p className="status">Status: {status}</p>
          <button
            onClick={handleScreenshot}
            disabled={isCapturing}
            className="capture-button"
          >
            {isCapturing ? 'Capturing...' : '📸 Take Screenshot (Cmd+Shift+1)'}
          </button>
          <button
            onClick={handleStartRecording}
            disabled={isCapturing}
            className="capture-button"
            style={{ background: '#FF3B30' }}
          >
            📹 Start Recording (Cmd+Shift+2)
          </button>
        </div>
      )}
    </div>
  )
}

export default App
