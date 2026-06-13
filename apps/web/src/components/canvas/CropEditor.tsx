import { useState, useRef, useEffect, useCallback } from 'react'
import { usePassportStore } from '../../stores/passportStore'

interface CropEditorProps {
  photoId?: string | null
  dataUrl?: string | null
  isOpen: boolean
  onClose: () => void
  onApply?: (croppedDataUrl: string) => void
}

const CANVAS_W = 400
const CANVAS_H = 500
const INITIAL_CROP_W = 200
const INITIAL_CROP_H = 250

export function CropEditor({ photoId, dataUrl: propDataUrl, isOpen, onClose, onApply }: CropEditorProps) {
  const { photos } = usePassportStore()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imageRef = useRef<HTMLImageElement | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [crop, setCrop] = useState({ x: 0, y: 0, w: INITIAL_CROP_W, h: INITIAL_CROP_H })
  const dragStart = useRef({ x: 0, y: 0 })

  const existingPhoto = photoId ? photos.find(p => p.id === photoId) : null
  const src = propDataUrl ?? existingPhoto?.dataUrl ?? null

  useEffect(() => {
    if (!isOpen || !src || !canvasRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const img = new Image()
    imageRef.current = img
    img.onload = () => {
      canvas.width = CANVAS_W
      canvas.height = CANVAS_H
      ctx.drawImage(img, 0, 0, CANVAS_W, CANVAS_H)
      setCrop({
        x: Math.round((CANVAS_W - INITIAL_CROP_W) / 2),
        y: Math.round((CANVAS_H - INITIAL_CROP_H) / 2),
        w: INITIAL_CROP_W,
        h: INITIAL_CROP_H,
      })
      drawCropOverlay(ctx, canvas.width, canvas.height)
    }
    img.src = src
  }, [isOpen, src])

  const drawCropOverlay = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number) => {
    if (!crop) return
    ctx.fillStyle = 'rgba(0,0,0,0.4)'
    ctx.fillRect(0, 0, w, h)
    ctx.clearRect(crop.x, crop.y, crop.w, crop.h)
    ctx.strokeStyle = '#3b82f6'
    ctx.lineWidth = 2
    ctx.strokeRect(crop.x, crop.y, crop.w, crop.h)
  }, [crop])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !crop) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const img = imageRef.current
    if (!img) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    drawCropOverlay(ctx, canvas.width, canvas.height)
  }, [crop, drawCropOverlay])

  const handleMouseDown = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return
    const scaleX = CANVAS_W / rect.width
    const scaleY = CANVAS_H / rect.height
    const canvasX = (e.clientX - rect.left) * scaleX
    const canvasY = (e.clientY - rect.top) * scaleY
    dragStart.current = { x: canvasX - crop.x, y: canvasY - crop.y }
    setIsDragging(true)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !canvasRef.current) return
    const rect = canvasRef.current.getBoundingClientRect()
    const scaleX = CANVAS_W / rect.width
    const scaleY = CANVAS_H / rect.height
    const canvasX = Math.max(0, Math.min((e.clientX - rect.left) * scaleX, CANVAS_W))
    const canvasY = Math.max(0, Math.min((e.clientY - rect.top) * scaleY, CANVAS_H))
    const newX = Math.max(0, Math.min(canvasX - dragStart.current.x, CANVAS_W - crop.w))
    const newY = Math.max(0, Math.min(canvasY - dragStart.current.y, CANVAS_H - crop.h))
    setCrop(prev => ({ ...prev, x: Math.round(newX), y: Math.round(newY) }))
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  const handleApply = () => {
    const img = imageRef.current
    if (!img || !onApply) return
    const scaleX = img.naturalWidth / CANVAS_W
    const scaleY = img.naturalHeight / CANVAS_H
    const sx = Math.round(crop.x * scaleX)
    const sy = Math.round(crop.y * scaleY)
    const sw = Math.round(crop.w * scaleX)
    const sh = Math.round(crop.h * scaleY)

    const outCanvas = document.createElement('canvas')
    outCanvas.width = sw
    outCanvas.height = sh
    const outCtx = outCanvas.getContext('2d')
    if (!outCtx) return
    outCtx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh)
    onApply(outCanvas.toDataURL('image/png'))
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-lg w-full mx-4 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Crop Photo</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        {src ? (
          <>
            <div className="border border-gray-300 rounded-lg overflow-hidden mb-4">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                className="w-full cursor-move"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
              />
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">
                Cancel
              </button>
              <button
                onClick={handleApply}
                className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Apply Crop
              </button>
            </div>
          </>
        ) : (
          <p className="text-gray-500 text-sm">No photo to crop</p>
        )}
      </div>
    </div>
  )
}
