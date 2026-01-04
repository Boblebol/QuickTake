import { useEffect, useRef, useState } from 'react'
import '../styles/ScreenshotOverlay.css'

interface SelectionRect {
  startX: number
  startY: number
  endX: number
  endY: number
}

interface ScreenshotOverlayProps {
  mode?: 'screenshot' | 'recording'
  onCapture: (rect: { x: number; y: number; width: number; height: number }) => void
  onCancel: () => void
}

export function ScreenshotOverlay({ mode = 'screenshot', onCapture, onCancel }: ScreenshotOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isSelecting, setIsSelecting] = useState(false)
  const [selection, setSelection] = useState<SelectionRect | null>(null)
  const [previewRect, setPreviewRect] = useState<SelectionRect | null>(null)

  // Handle mouse down - start selection
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    setIsSelecting(true)
    setSelection({
      startX: x,
      startY: y,
      endX: x,
      endY: y,
    })
  }

  // Handle mouse move - update selection preview
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isSelecting || !selection) return

    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    setPreviewRect({
      ...selection,
      endX: x,
      endY: y,
    })
  }

  // Handle mouse up - end selection
  const handleMouseUp = () => {
    if (!isSelecting) return
    setIsSelecting(false)
  }

  // Capture on Enter
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      onCancel()
    } else if (e.key === ' ' && !isSelecting) {
      // Full screen capture
      e.preventDefault()
      onCapture({
        x: 0,
        y: 0,
        width: 0,
        height: 0,
      })
    } else if (e.key === 'Enter' && previewRect) {
      // Region capture
      e.preventDefault()
      const x = Math.min(previewRect.startX, previewRect.endX)
      const y = Math.min(previewRect.startY, previewRect.endY)
      const width = Math.abs(previewRect.endX - previewRect.startX)
      const height = Math.abs(previewRect.endY - previewRect.startY)

      if (width > 0 && height > 0) {
        onCapture({ x, y, width, height })
      }
    }
  }

  // Draw overlay
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas size to window size
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    // Draw semi-transparent dark overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw selection rectangle if exists
    if (previewRect) {
      const x = Math.min(previewRect.startX, previewRect.endX)
      const y = Math.min(previewRect.startY, previewRect.endY)
      const width = Math.abs(previewRect.endX - previewRect.startX)
      const height = Math.abs(previewRect.endY - previewRect.startY)

      // Clear the selected area
      ctx.clearRect(x, y, width, height)

      // Draw border
      ctx.strokeStyle = '#007aff'
      ctx.lineWidth = 2
      ctx.strokeRect(x, y, width, height)

      // Draw corner handles
      const handleSize = 8
      ctx.fillStyle = '#007aff'

      // Top-left
      ctx.fillRect(x - handleSize / 2, y - handleSize / 2, handleSize, handleSize)
      // Top-right
      ctx.fillRect(x + width - handleSize / 2, y - handleSize / 2, handleSize, handleSize)
      // Bottom-left
      ctx.fillRect(x - handleSize / 2, y + height - handleSize / 2, handleSize, handleSize)
      // Bottom-right
      ctx.fillRect(x + width - handleSize / 2, y + height - handleSize / 2, handleSize, handleSize)

      // Draw dimensions text
      if (width > 0 && height > 0) {
        const text = `${Math.round(width)} × ${Math.round(height)}`
        ctx.font = '14px sans-serif'
        ctx.fillStyle = '#007aff'
        ctx.fillText(text, x + 8, y - 8)
      }
    }
  }, [previewRect])

  // Setup keyboard listener
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [previewRect])

  return (
    <div className="screenshot-overlay">
      <canvas
        ref={canvasRef}
        className="overlay-canvas"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />
      <div className="overlay-instructions">
        <p className="title">{mode === 'recording' ? '🎬 Record a Video' : '📸 Take a Screenshot'}</p>
        <div className="shortcuts">
          <span>Drag to select region</span>
          <span>•</span>
          <span>SPACE for full screen</span>
          <span>•</span>
          <span>ENTER to {mode === 'recording' ? 'record' : 'capture'}</span>
          <span>•</span>
          <span>ESC to cancel</span>
        </div>
      </div>
    </div>
  )
}
