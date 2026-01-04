import { useEffect, useRef, useState } from 'react'
import '../styles/ImageEditor.css'

type ToolType = 'rectangle' | 'text' | 'crop' | 'arrow' | 'highlight' | 'blur' | 'none'

interface TextAnnotation {
  id: string
  x: number
  y: number
  text: string
  fontSize: number
}

interface RectAnnotation {
  id: string
  x: number
  y: number
  width: number
  height: number
  color: string
}

interface ArrowAnnotation {
  id: string
  startX: number
  startY: number
  endX: number
  endY: number
  color: string
  thickness: number
}

interface HighlightAnnotation {
  id: string
  x: number
  y: number
  width: number
  height: number
  color: string
  opacity: number
}

interface BlurAnnotation {
  id: string
  x: number
  y: number
  width: number
  height: number
  pixelSize: number
}

interface Annotation {
  rectangles: RectAnnotation[]
  texts: TextAnnotation[]
  arrows: ArrowAnnotation[]
  highlights: HighlightAnnotation[]
  blurs: BlurAnnotation[]
  crops?: { x: number; y: number; width: number; height: number }
}

interface ImageEditorProps {
  imagePath: string
  onSave: (canvas: HTMLCanvasElement) => void
  onCancel: () => void
}

export function ImageEditor({ imagePath, onSave, onCancel }: ImageEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLImageElement | null>(null)

  // History for undo/redo
  const [history, setHistory] = useState<Annotation[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)

  const [currentTool, setCurrentTool] = useState<ToolType>('none')
  const [annotations, setAnnotations] = useState<Annotation>({
    rectangles: [],
    texts: [],
    arrows: [],
    highlights: [],
    blurs: [],
  })
  const [showLayers, setShowLayers] = useState(false)
  const [isDrawing, setIsDrawing] = useState(false)
  const [startPos, setStartPos] = useState({ x: 0, y: 0 })
  const [color, setColor] = useState('#FF0000')
  const [fontSize, setFontSize] = useState(16)
  const [arrowThickness, setArrowThickness] = useState(2)
  const [highlightOpacity, setHighlightOpacity] = useState(0.3)
  const [highlightColor, setHighlightColor] = useState('#FFFF00')
  const [blurPixelSize, setBlurPixelSize] = useState(10)
  const [textInput, setTextInput] = useState('')
  const [showTextInput, setShowTextInput] = useState(false)
  const [inputPos, setInputPos] = useState({ x: 0, y: 0 })

  // Save to history
  const saveToHistory = (newAnnotations: Annotation) => {
    const newHistory = history.slice(0, historyIndex + 1)
    newHistory.push(JSON.parse(JSON.stringify(newAnnotations)))
    setHistory(newHistory)
    setHistoryIndex(newHistory.length - 1)
  }

  // Undo function
  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1
      setHistoryIndex(newIndex)
      setAnnotations(JSON.parse(JSON.stringify(history[newIndex])))
    }
  }

  // Redo function
  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1
      setHistoryIndex(newIndex)
      setAnnotations(JSON.parse(JSON.stringify(history[newIndex])))
    }
  }

  // Delete layer by id
  const deleteLayer = (id: string) => {
    const newAnnotations = {
      ...annotations,
      rectangles: annotations.rectangles.filter((r) => r.id !== id),
      texts: annotations.texts.filter((t) => t.id !== id),
      arrows: annotations.arrows.filter((a) => a.id !== id),
      highlights: annotations.highlights.filter((h) => h.id !== id),
      blurs: annotations.blurs.filter((b) => b.id !== id),
    }
    setAnnotations(newAnnotations)
    saveToHistory(newAnnotations)
  }

  // Load and draw image
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Create image from tauri protocol path
    const img = new Image()
    img.src = `tauri://localhost/${imagePath.replace(/^\//, '')}`

    img.onload = () => {
      imageRef.current = img

      // Set canvas size to image size
      canvas.width = img.width
      canvas.height = img.height

      // Draw image
      ctx.drawImage(img, 0, 0)

      // Redraw annotations
      redrawCanvas()
    }

    img.onerror = () => {
      console.error('Failed to load image:', imagePath)
    }
  }, [imagePath])

  // Draw arrow helper
  const drawArrow = (ctx: CanvasRenderingContext2D, fromX: number, fromY: number, toX: number, toY: number, color: string, thickness: number) => {
    const headlen = 15
    const angle = Math.atan2(toY - fromY, toX - fromX)

    ctx.strokeStyle = color
    ctx.fillStyle = color
    ctx.lineWidth = thickness

    // Draw line
    ctx.beginPath()
    ctx.moveTo(fromX, fromY)
    ctx.lineTo(toX, toY)
    ctx.stroke()

    // Draw arrowhead
    ctx.beginPath()
    ctx.moveTo(toX, toY)
    ctx.lineTo(toX - headlen * Math.cos(angle - Math.PI / 6), toY - headlen * Math.sin(angle - Math.PI / 6))
    ctx.lineTo(toX - headlen * Math.cos(angle + Math.PI / 6), toY - headlen * Math.sin(angle + Math.PI / 6))
    ctx.closePath()
    ctx.fill()
  }

  // Draw blur effect (pixelated)
  const drawBlur = (ctx: CanvasRenderingContext2D, imageData: ImageData, x: number, y: number, width: number, height: number, pixelSize: number) => {
    const data = imageData.data
    for (let i = 0; i < height; i += pixelSize) {
      for (let j = 0; j < width; j += pixelSize) {
        const px = (y + i) * imageData.width + (x + j)
        const idx = px * 4

        const r = data[idx]
        const g = data[idx + 1]
        const b = data[idx + 2]

        for (let di = 0; di < pixelSize && i + di < height; di++) {
          for (let dj = 0; dj < pixelSize && j + dj < width; dj++) {
            const pidx = ((y + i + di) * imageData.width + (x + j + dj)) * 4
            data[pidx] = r
            data[pidx + 1] = g
            data[pidx + 2] = b
          }
        }
      }
    }
    ctx.putImageData(imageData, 0, 0)
  }

  // Redraw everything
  const redrawCanvas = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || !imageRef.current) return

    // Draw base image
    ctx.drawImage(imageRef.current, 0, 0)

    // Draw rectangles
    annotations.rectangles.forEach((rect) => {
      ctx.strokeStyle = rect.color
      ctx.lineWidth = 2
      ctx.strokeRect(rect.x, rect.y, rect.width, rect.height)
    })

    // Draw arrows
    annotations.arrows.forEach((arrow) => {
      drawArrow(ctx, arrow.startX, arrow.startY, arrow.endX, arrow.endY, arrow.color, arrow.thickness)
    })

    // Draw highlights
    annotations.highlights.forEach((highlight) => {
      ctx.fillStyle = highlight.color
      ctx.globalAlpha = highlight.opacity
      ctx.fillRect(highlight.x, highlight.y, highlight.width, highlight.height)
      ctx.globalAlpha = 1
    })

    // Draw blurs
    annotations.blurs.forEach((blur) => {
      const imageData = ctx.getImageData(blur.x, blur.y, blur.width, blur.height)
      drawBlur(ctx, imageData, blur.x, blur.y, blur.width, blur.height, blur.pixelSize)
    })

    // Draw text
    annotations.texts.forEach((text) => {
      ctx.fillStyle = '#FF0000'
      ctx.font = `${text.fontSize}px sans-serif`
      ctx.fillText(text.text, text.x, text.y)
    })
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + Z for undo
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault()
        handleUndo()
        return
      }
      // Ctrl/Cmd + Shift + Z for redo
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && e.shiftKey) {
        e.preventDefault()
        handleRedo()
        return
      }

      // Uppercase and lowercase versions
      const key = e.key.toLowerCase()

      if (key === 'r') {
        e.preventDefault()
        setCurrentTool(currentTool === 'rectangle' ? 'none' : 'rectangle')
      } else if (key === 't') {
        e.preventDefault()
        setCurrentTool(currentTool === 'text' ? 'none' : 'text')
      } else if (key === 'c') {
        e.preventDefault()
        setCurrentTool(currentTool === 'crop' ? 'none' : 'crop')
      } else if (key === 'a') {
        e.preventDefault()
        setCurrentTool(currentTool === 'arrow' ? 'none' : 'arrow')
      } else if (key === 'h') {
        e.preventDefault()
        setCurrentTool(currentTool === 'highlight' ? 'none' : 'highlight')
      } else if (key === 'b') {
        e.preventDefault()
        setCurrentTool(currentTool === 'blur' ? 'none' : 'blur')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [currentTool, historyIndex, history])

  // Mouse events
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (currentTool === 'none' || currentTool === 'text') return

    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    if (currentTool === 'rectangle' || currentTool === 'crop' || currentTool === 'arrow' || currentTool === 'highlight' || currentTool === 'blur') {
      setIsDrawing(true)
      setStartPos({ x, y })
    }
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || currentTool === 'none') return

    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || !imageRef.current) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    // Redraw base
    ctx.drawImage(imageRef.current, 0, 0)

    // Redraw annotations
    annotations.rectangles.forEach((r) => {
      ctx.strokeStyle = r.color
      ctx.lineWidth = 2
      ctx.strokeRect(r.x, r.y, r.width, r.height)
    })
    annotations.texts.forEach((t) => {
      ctx.fillStyle = '#FF0000'
      ctx.font = `${t.fontSize}px sans-serif`
      ctx.fillText(t.text, t.x, t.y)
    })

    // Draw additional annotations in preview
    annotations.arrows.forEach((a) => {
      drawArrow(ctx, a.startX, a.startY, a.endX, a.endY, a.color, a.thickness)
    })
    annotations.highlights.forEach((h) => {
      ctx.fillStyle = h.color
      ctx.globalAlpha = h.opacity
      ctx.fillRect(h.x, h.y, h.width, h.height)
      ctx.globalAlpha = 1
    })
    annotations.blurs.forEach((b) => {
      const imageData = ctx.getImageData(b.x, b.y, b.width, b.height)
      drawBlur(ctx, imageData, b.x, b.y, b.width, b.height, b.pixelSize)
    })

    // Draw preview
    const width = x - startPos.x
    const height = y - startPos.y

    if (currentTool === 'rectangle') {
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.strokeRect(startPos.x, startPos.y, width, height)
    } else if (currentTool === 'crop') {
      ctx.strokeStyle = '#00FF00'
      ctx.lineWidth = 2
      ctx.strokeRect(startPos.x, startPos.y, width, height)
    } else if (currentTool === 'arrow') {
      drawArrow(ctx, startPos.x, startPos.y, x, y, color, arrowThickness)
    } else if (currentTool === 'highlight') {
      ctx.fillStyle = highlightColor
      ctx.globalAlpha = highlightOpacity
      ctx.fillRect(startPos.x, startPos.y, width, height)
      ctx.globalAlpha = 1
    } else if (currentTool === 'blur') {
      ctx.strokeStyle = '#FF00FF'
      ctx.lineWidth = 2
      ctx.setLineDash([5, 5])
      ctx.strokeRect(startPos.x, startPos.y, width, height)
      ctx.setLineDash([])
    }
  }

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return

    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const width = x - startPos.x
    const height = y - startPos.y

    let newAnnotations = { ...annotations }

    if (currentTool === 'rectangle' && Math.abs(width) > 5 && Math.abs(height) > 5) {
      const newRect: RectAnnotation = {
        id: `rect-${Date.now()}`,
        x: Math.min(startPos.x, x),
        y: Math.min(startPos.y, y),
        width: Math.abs(width),
        height: Math.abs(height),
        color,
      }
      newAnnotations = {
        ...annotations,
        rectangles: [...annotations.rectangles, newRect],
      }
    } else if (currentTool === 'crop' && Math.abs(width) > 5 && Math.abs(height) > 5) {
      newAnnotations = {
        ...annotations,
        crops: {
          x: Math.min(startPos.x, x),
          y: Math.min(startPos.y, y),
          width: Math.abs(width),
          height: Math.abs(height),
        },
      }
      setCurrentTool('none')
    } else if (currentTool === 'arrow' && (Math.abs(width) > 5 || Math.abs(height) > 5)) {
      const newArrow: ArrowAnnotation = {
        id: `arrow-${Date.now()}`,
        startX: startPos.x,
        startY: startPos.y,
        endX: x,
        endY: y,
        color,
        thickness: arrowThickness,
      }
      newAnnotations = {
        ...annotations,
        arrows: [...annotations.arrows, newArrow],
      }
    } else if (currentTool === 'highlight' && Math.abs(width) > 5 && Math.abs(height) > 5) {
      const newHighlight: HighlightAnnotation = {
        id: `highlight-${Date.now()}`,
        x: Math.min(startPos.x, x),
        y: Math.min(startPos.y, y),
        width: Math.abs(width),
        height: Math.abs(height),
        color: highlightColor,
        opacity: highlightOpacity,
      }
      newAnnotations = {
        ...annotations,
        highlights: [...annotations.highlights, newHighlight],
      }
    } else if (currentTool === 'blur' && Math.abs(width) > 5 && Math.abs(height) > 5) {
      const newBlur: BlurAnnotation = {
        id: `blur-${Date.now()}`,
        x: Math.min(startPos.x, x),
        y: Math.min(startPos.y, y),
        width: Math.abs(width),
        height: Math.abs(height),
        pixelSize: blurPixelSize,
      }
      newAnnotations = {
        ...annotations,
        blurs: [...annotations.blurs, newBlur],
      }
    }

    if (newAnnotations !== annotations) {
      setAnnotations(newAnnotations)
      saveToHistory(newAnnotations)
    }

    setIsDrawing(false)
    redrawCanvas()
  }

  // Text tool
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (currentTool !== 'text') return

    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    setInputPos({ x, y })
    setShowTextInput(true)
  }

  const handleTextSubmit = () => {
    if (!textInput.trim()) {
      setShowTextInput(false)
      return
    }

    const newText: TextAnnotation = {
      id: `text-${Date.now()}`,
      x: inputPos.x,
      y: inputPos.y,
      text: textInput,
      fontSize,
    }

    const newAnnotations = {
      ...annotations,
      texts: [...annotations.texts, newText],
    }

    setAnnotations(newAnnotations)
    saveToHistory(newAnnotations)

    setTextInput('')
    setShowTextInput(false)
    redrawCanvas()
  }

  // Export
  const handleSave = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    // Apply crop if exists
    if (annotations.crops) {
      const ctx = canvas.getContext('2d')
      if (!ctx || !imageRef.current) return

      const croppedCanvas = document.createElement('canvas')
      croppedCanvas.width = annotations.crops.width
      croppedCanvas.height = annotations.crops.height

      const croppedCtx = croppedCanvas.getContext('2d')
      if (!croppedCtx) return

      croppedCtx.drawImage(
        canvas,
        annotations.crops.x,
        annotations.crops.y,
        annotations.crops.width,
        annotations.crops.height,
        0,
        0,
        annotations.crops.width,
        annotations.crops.height
      )

      onSave(croppedCanvas)
    } else {
      onSave(canvas)
    }
  }

  // Download image
  const handleDownload = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const link = document.createElement('a')
    link.href = canvas.toDataURL('image/png')
    link.download = `quicktake-${Date.now()}.png`
    link.click()
  }

  return (
    <div className="image-editor">
      {/* Toolbar */}
      <div className="editor-toolbar">
        <div className="toolbar-section">
          <h3>Basic Tools</h3>
          <button
            className={`tool-btn ${currentTool === 'rectangle' ? 'active' : ''}`}
            onClick={() => setCurrentTool(currentTool === 'rectangle' ? 'none' : 'rectangle')}
            title="Rectangle tool (R)"
          >
            ▭ Rectangle
          </button>
          <button
            className={`tool-btn ${currentTool === 'text' ? 'active' : ''}`}
            onClick={() => setCurrentTool(currentTool === 'text' ? 'none' : 'text')}
            title="Text tool (T)"
          >
            T Text
          </button>
          <button
            className={`tool-btn ${currentTool === 'crop' ? 'active' : ''}`}
            onClick={() => setCurrentTool(currentTool === 'crop' ? 'none' : 'crop')}
            title="Crop tool (C)"
          >
            ⊞ Crop
          </button>
        </div>

        <div className="toolbar-section">
          <h3>Advanced</h3>
          <button
            className={`tool-btn ${currentTool === 'arrow' ? 'active' : ''}`}
            onClick={() => setCurrentTool(currentTool === 'arrow' ? 'none' : 'arrow')}
            title="Arrow/Line tool (A)"
          >
            → Arrow
          </button>
          <button
            className={`tool-btn ${currentTool === 'highlight' ? 'active' : ''}`}
            onClick={() => setCurrentTool(currentTool === 'highlight' ? 'none' : 'highlight')}
            title="Highlight tool (H)"
          >
            ◆ Highlight
          </button>
          <button
            className={`tool-btn ${currentTool === 'blur' ? 'active' : ''}`}
            onClick={() => setCurrentTool(currentTool === 'blur' ? 'none' : 'blur')}
            title="Blur tool (B)"
          >
            ≈ Blur
          </button>
        </div>

        <div className="toolbar-section">
          <label>Color:</label>
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            disabled={currentTool !== 'rectangle'}
            className="color-picker"
          />
        </div>

        <div className="toolbar-section">
          <label>Font Size:</label>
          <input
            type="number"
            value={fontSize}
            onChange={(e) => setFontSize(parseInt(e.target.value))}
            disabled={currentTool !== 'text'}
            min="8"
            max="72"
            className="font-input"
          />
        </div>

        <div className="toolbar-section">
          <label>Arrow Thickness:</label>
          <input
            type="range"
            value={arrowThickness}
            onChange={(e) => setArrowThickness(parseInt(e.target.value))}
            disabled={currentTool !== 'arrow'}
            min="1"
            max="10"
            className="slider-input"
          />
          <span className="slider-value">{arrowThickness}px</span>
        </div>

        <div className="toolbar-section">
          <label>Highlight Color:</label>
          <input
            type="color"
            value={highlightColor}
            onChange={(e) => setHighlightColor(e.target.value)}
            disabled={currentTool !== 'highlight'}
            className="color-picker"
          />
          <label>Opacity:</label>
          <input
            type="range"
            value={highlightOpacity}
            onChange={(e) => setHighlightOpacity(parseFloat(e.target.value))}
            disabled={currentTool !== 'highlight'}
            min="0.1"
            max="0.9"
            step="0.1"
            className="slider-input"
          />
          <span className="slider-value">{(highlightOpacity * 100).toFixed(0)}%</span>
        </div>

        <div className="toolbar-section">
          <label>Blur Pixel Size:</label>
          <input
            type="range"
            value={blurPixelSize}
            onChange={(e) => setBlurPixelSize(parseInt(e.target.value))}
            disabled={currentTool !== 'blur'}
            min="5"
            max="50"
            className="slider-input"
          />
          <span className="slider-value">{blurPixelSize}px</span>
        </div>

        <div className="toolbar-section">
          <button
            onClick={handleUndo}
            disabled={historyIndex <= 0}
            className="action-btn secondary"
            title="Undo (Ctrl+Z)"
          >
            ↶ Undo
          </button>
          <button
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
            className="action-btn secondary"
            title="Redo (Ctrl+Shift+Z)"
          >
            ↷ Redo
          </button>
        </div>

        <div className="toolbar-section">
          <button
            onClick={() => setShowLayers(!showLayers)}
            className={`action-btn ${showLayers ? 'primary' : 'secondary'}`}
            title="Toggle layers panel"
          >
            ⊞ Layers ({(annotations.rectangles.length + annotations.texts.length + annotations.arrows.length + annotations.highlights.length + annotations.blurs.length)})
          </button>
        </div>

        <div className="toolbar-section">
          <button onClick={handleDownload} className="action-btn primary">
            ⬇ Download
          </button>
          <button onClick={handleSave} className="action-btn primary">
            ✓ Save
          </button>
          <button onClick={onCancel} className="action-btn secondary">
            ✕ Cancel
          </button>
        </div>
      </div>

      {/* Layers Panel */}
      {showLayers && (
        <div className="layers-panel">
          <div className="layers-header">
            <h3>Layers ({(annotations.rectangles.length + annotations.texts.length + annotations.arrows.length + annotations.highlights.length + annotations.blurs.length)})</h3>
          </div>
          <div className="layers-list">
            {annotations.rectangles.length === 0 && annotations.texts.length === 0 && annotations.arrows.length === 0 && annotations.highlights.length === 0 && annotations.blurs.length === 0 ? (
              <div className="layers-empty">No layers yet</div>
            ) : (
              <>
                {annotations.rectangles.map((rect, idx) => (
                  <div key={rect.id} className="layer-item">
                    <div className="layer-info">
                      <span className="layer-type">▭</span>
                      <span className="layer-label">Rectangle {idx + 1}</span>
                      <span className="layer-color" style={{ backgroundColor: rect.color }}></span>
                    </div>
                    <button
                      className="layer-delete-btn"
                      onClick={() => deleteLayer(rect.id)}
                      title="Delete layer"
                    >
                      ✕
                    </button>
                  </div>
                ))}
                {annotations.texts.map((text, idx) => (
                  <div key={text.id} className="layer-item">
                    <div className="layer-info">
                      <span className="layer-type">T</span>
                      <span className="layer-label">Text {idx + 1}</span>
                      <span className="layer-preview">"{text.text.substring(0, 20)}{text.text.length > 20 ? '...' : ''}"</span>
                    </div>
                    <button
                      className="layer-delete-btn"
                      onClick={() => deleteLayer(text.id)}
                      title="Delete layer"
                    >
                      ✕
                    </button>
                  </div>
                ))}
                {annotations.arrows.map((arrow, idx) => (
                  <div key={arrow.id} className="layer-item">
                    <div className="layer-info">
                      <span className="layer-type">→</span>
                      <span className="layer-label">Arrow {idx + 1}</span>
                      <span className="layer-color" style={{ backgroundColor: arrow.color }}></span>
                    </div>
                    <button
                      className="layer-delete-btn"
                      onClick={() => deleteLayer(arrow.id)}
                      title="Delete layer"
                    >
                      ✕
                    </button>
                  </div>
                ))}
                {annotations.highlights.map((highlight, idx) => (
                  <div key={highlight.id} className="layer-item">
                    <div className="layer-info">
                      <span className="layer-type">◆</span>
                      <span className="layer-label">Highlight {idx + 1}</span>
                      <span className="layer-color" style={{ backgroundColor: highlight.color }}></span>
                    </div>
                    <button
                      className="layer-delete-btn"
                      onClick={() => deleteLayer(highlight.id)}
                      title="Delete layer"
                    >
                      ✕
                    </button>
                  </div>
                ))}
                {annotations.blurs.map((blur, idx) => (
                  <div key={blur.id} className="layer-item">
                    <div className="layer-info">
                      <span className="layer-type">≈</span>
                      <span className="layer-label">Blur {idx + 1}</span>
                    </div>
                    <button
                      className="layer-delete-btn"
                      onClick={() => deleteLayer(blur.id)}
                      title="Delete layer"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      )}

      {/* Canvas container */}
      <div className="editor-canvas-container" ref={containerRef}>
        <canvas
          ref={canvasRef}
          className="editor-canvas"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onClick={handleCanvasClick}
        />

        {/* Text input overlay */}
        {showTextInput && (
          <div
            className="text-input-overlay"
            style={{
              left: `${inputPos.x}px`,
              top: `${inputPos.y}px`,
            }}
          >
            <input
              autoFocus
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleTextSubmit()
                if (e.key === 'Escape') setShowTextInput(false)
              }}
              placeholder="Enter text..."
              className="text-input"
            />
          </div>
        )}
      </div>

      {/* Status */}
      <div className="editor-status">
        Current tool: <strong>{currentTool === 'none' ? 'None' : currentTool}</strong>
      </div>
    </div>
  )
}
