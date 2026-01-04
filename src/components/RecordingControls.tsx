import { useEffect, useState } from 'react'

interface RecordingControlsProps {
  onStop: () => void
}

export function RecordingControls({ onStop }: RecordingControlsProps) {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds((prev) => prev + 1)
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60)
    const secsRem = secs % 60
    return `${String(mins).padStart(2, '0')}:${String(secsRem).padStart(2, '0')}`
  }

  return (
    <div className="recording-controls">
      <div className="recording-indicator">
        <span className="recording-dot"></span>
        <span>Recording...</span>
      </div>
      <div className="recording-timer">{formatTime(seconds)}</div>
      <button onClick={onStop} className="stop-button">
        ⏹ Stop Recording
      </button>
    </div>
  )
}
