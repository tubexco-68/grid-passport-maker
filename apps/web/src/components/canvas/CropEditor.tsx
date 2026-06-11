import React, { useState, useRef, useEffect } from 'react'
import { fabric } from 'fabric'

interface CropEditorProps {
  isOpen: boolean
  onClose: () => void
  onCrop: (cropData: any) => void
}

export function CropEditor({ isOpen, onClose, onCrop }: CropEditorProps) {
  const [cropRect, setCropRect] = useState({ x: 0, y: 0, width: 100, height: 100 })
  const canvasRef = useRef<fabric.Canvas | null>(null)
  const imageRef = useRef<fabric.Image | null>(null)

  useEffect(() => {
    if (!isOpen) return

    const canvasElement = document.createElement('canvas')
    const canvas = new fabric.Canvas(canvasElement, {
      width: 400,
      height: 600,
      backgroundColor: '#fff'
    })
    canvasRef.current = canvas

    fabric.Image.fromURL('https://via.placeholder.com/400x600?text=Sample+Photo', (img) => {
      imageRef.current = img
      canvas.add(img)
      canvas.centerObject(img)
      canvas.setActiveObject(img)
      canvas.renderAll()
    })

    return () => {
      canvas.dispose()
      canvasRef.current = null
      imageRef.current = null
    }
  }, [isOpen])

  const handleCrop = () => {
    if (!canvasRef.current || !imageRef.current) return

    const cropData = {
      x: cropRect.x,
      y: cropRect.y,
      width: cropRect.width,
      height: cropRect.height,
      image: imageRef.current.toDataURL()
    }

    onCrop(cropData)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
        <h3 className="text-lg font-semibold mb-4">Crop Passport Photo</h3>
        <div className="border border-gray-300 bg-gray-50 rounded-lg p-4 mb-4">
          <div ref={canvasRef} className="w-full h-96 bg-white rounded border" />
        </div>
        <div className="flex justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:text-gray-800"
          >
            Cancel
          </button>
          <button
            onClick={handleCrop}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Apply Crop
          </button>
        </div>
      </div>
    </div>
  )
}
