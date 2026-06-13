import React, { useState, useRef, useEffect, useCallback } from 'react'
import { fabric } from 'fabric'
import { useCanvasStore } from '../../stores/canvasStore'

interface PassportCanvasProps {
  className?: string
}

export function PassportCanvas({ className }: PassportCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [fabricCanvas, setFabricCanvas] = useState<fabric.Canvas | null>(null)
  const { setCanvas, addObject, removeObject, setSelectedObject } = useCanvasStore()

  useEffect(() => {
    if (!containerRef.current) return

    const el = document.createElement('canvas')
    containerRef.current.appendChild(el)
    const canvas = new fabric.Canvas(el, {
      width: 400,
      height: 600,
      backgroundColor: '#f8f9fa',
      selection: true,
      preserveObjectStacking: true
    })

    canvas.selectionColor = 'rgba(59, 130, 246, 0.3)'
    canvas.selectionBorderColor = '#3B82F6'
    canvas.selectionLineWidth = 2

    setFabricCanvas(canvas)
    setCanvas(canvas)

    return () => {
      canvas.dispose()
    }
  }, [setCanvas])

  const handleObjectAdded = useCallback((e: any) => {
    const obj = e.target
    if (obj) {
      addObject(obj)
      setSelectedObject(obj)
    }
  }, [addObject, setSelectedObject])

  const handleObjectRemoved = useCallback((e: any) => {
    const obj = e.target
    if (obj) {
      removeObject(obj.id || '')
      setSelectedObject(null)
    }
  }, [setSelectedObject])

  useEffect(() => {
    if (fabricCanvas) {
      fabricCanvas.on('object:added', handleObjectAdded)
      fabricCanvas.on('object:removed', handleObjectRemoved)
      return () => {
        fabricCanvas.off('object:added', handleObjectAdded)
        fabricCanvas.off('object:removed', handleObjectRemoved)
      }
    }
  }, [fabricCanvas, handleObjectAdded, handleObjectRemoved])

  return (
    <div className={`relative bg-white rounded-lg shadow-lg overflow-hidden ${className || ''}`}>
      <div ref={containerRef} className="w-full h-full" />
      <div className="absolute bottom-4 right-4 flex space-x-2">
        <button
          onClick={() => fabricCanvas?.zoomToPoint(new fabric.Point(200, 300), 0.8)}
          className="p-2 bg-white border rounded-md hover:bg-gray-50"
        >
          <span className="text-sm">Zoom In</span>
        </button>
        <button
          onClick={() => fabricCanvas?.zoomToPoint(new fabric.Point(200, 300), 0.5)}
          className="p-2 bg-white border rounded-md hover:bg-gray-50"
        >
          <span className="text-sm">Zoom Out</span>
        </button>
      </div>
    </div>
  )
}
