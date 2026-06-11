import { useState, useRef, useEffect, useCallback } from 'react'
import { usePassport } from '../../contexts/PassportContext'

interface CropEditorProps {
  photoId: string | null
  isOpen: boolean
  onClose: () => void
}

export function CropEditor({ photoId, isOpen, onClose }: CropEditorProps) {
  const { photos } = usePassport()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [crop, setCrop] = useState({ x: 0, y: 0, w: 200, h: 250 })
  const dragStart = useRef({ x: 0, y: 0 })

  const photo = photoId ? photos.find(p => p.id === photoId) : null

  useEffect(() => {
    if (!isOpen || !photo || !canvasRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const img = new Image()
    img.onload = () => {
      canvas.width = 400
      canvas.height = 500
      ctx.drawImage(img, 0, 0, 400, 500)
      drawCropOverlay(ctx)
    }
    img.src = photo.dataUrl
  }, [isOpen, photo])

  const drawCropOverlay = (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = 'rgba(0,0,0,0.4)'
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
    ctx.clearRect(crop.x, crop.y, crop.w, crop.h)
    ctx.strokeStyle = '#3b82f6'
    ctx.lineWidth = 2
    ctx.strokeRect(crop.x, crop.y, crop.w, crop.h)
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return
    dragStart.current = { x: e.clientX - rect.left - crop.x, y: e.clientY - rect.top - crop.y }
    setIsDragging(true)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !canvasRef.current) return
    const rect = canvasRef.current.getBoundingClientRect()
    const newX = Math.max(0, Math.min(e.clientX - rect.left - dragStart.current.x, canvasRef.current.width - crop.w))
    const newY = Math.max(0, Math.min(e.clientY - rect.top - dragStart.current.y, canvasRef.current.height - crop.h))
    setCrop(prev => ({ ...prev, x: newX, y: newY }))
  }

  const handleMouseUp = () => {
    setIsDragging(false)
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
        {photo ? (
          <>
            <div className="border border-gray-300 rounded-lg overflow-hidden mb-4">
              <canvas
                ref={canvasRef}
                width={400}
                height={500}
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
                onClick={() => { onClose() }}
                className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Apply Crop
              </button>
            </div>
          </>
        ) : (
          <p className="text-gray-500 text-sm">Select a photo to crop</p>
        )}
      </div>
    </div>
  )
}
