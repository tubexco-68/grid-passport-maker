import React from 'react'

interface GridOverlayProps {
  cols: number
  rows: number
  width: number
  height: number
  cellWidth: number
  cellHeight: number
}

export function GridOverlay({ cols, rows, width, height, cellWidth, cellHeight }: GridOverlayProps) {
  const startX = (width - cellWidth * cols) / 2
  const startY = (height - cellHeight * rows) / 2

  return (
    <div className="absolute inset-0 pointer-events-none">
      <svg width={width} height={height} className="absolute inset-0">
        {Array.from({ length: cols + 1 }).map((_, i) => (
          <line
            key={`vertical-${i}`}
            x1={startX + i * cellWidth}
            y1={startY}
            x2={startX + i * cellWidth}
            y2={startY + rows * cellHeight}
            stroke="rgba(59, 130, 246, 0.3)"
            strokeWidth="1"
            strokeDasharray="5,5"
          />
        ))}
        {Array.from({ length: rows + 1 }).map((_, i) => (
          <line
            key={`horizontal-${i}`}
            x1={startX}
            y1={startY + i * cellHeight}
            x2={startX + cols * cellWidth}
            y2={startY + i * cellHeight}
            stroke="rgba(59, 130, 246, 0.3)"
            strokeWidth="1"
            strokeDasharray="5,5"
          />
        ))}
      </svg>
    </div>
  )
}
