import React from 'react'
import { fabric } from 'fabric'
import { useCanvasStore } from '../../stores/canvasStore'

interface PassportSlotProps {
  id: string
  x: number
  y: number
  width: number
  height: number
  isSelected?: boolean
  onSelect?: (id: string) => void
}

export function PassportSlot({ id, x, y, width, height, isSelected, onSelect }: PassportSlotProps) {
  const slotRef = React.useRef<HTMLDivElement>(null)

  const handleClick = () => {
    onSelect?.(id)
  }

  return (
    <div
      ref={slotRef}
      className={`absolute cursor-pointer transition-all ${isSelected ? 'ring-2 ring-blue-500' : 'hover:ring-1 hover:ring-gray-400'}`}
      style={{
        left: x,
        top: y,
        width,
        height
      }}
      onClick={handleClick}
    >
      <div className={`w-full h-full rounded border-2 ${isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-gray-50'} flex items-center justify-center`}>        <span className="text-xs text-gray-500">Slot</span>
      </div>
    </div>
  )
}
