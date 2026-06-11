import React, { useState } from 'react'
import { useCanvas } from '../contexts/CanvasContext'
import { usePassport } from '../contexts/PassportContext'
import { useAI } from '../contexts/AIContext'

export function ExportModal() {
  const [isOpen, setIsOpen] = useState(false)
  const { exportCanvas } = useCanvas()
  const { country, gridSize, orientation, resolution } = usePassport()
  const { complianceScore, faceCount } = useAI()

  const handleExport = async (format: 'pdf' | 'png' | 'jpg') => {
    try {
      const dataUrl = await exportCanvas()

      if (format === 'pdf') {
        const { default: html2pdf } = await import('html2pdf.js')
        const element = document.createElement('div')
        element.innerHTML = `<img src="${dataUrl}" />`
        await html2pdf().from(element).save(`passport-grid-${country}-${Date.now()}.pdf`)
      } else {
        const link = document.createElement('a')
        link.download = `passport-grid-${country}-${Date.now()}.${format}`
        link.href = dataUrl
        link.click()
      }
    } catch (error) {
      console.error('Export failed:', error)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 className="text-lg font-semibold mb-4">Export Passport Grid</h3>

        <div className="space-y-4 mb-6">
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Country:</span>
            <span className="text-sm font-medium">{country}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Photos per sheet:</span>
            <span className="text-sm font-medium">{gridSize}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Orientation:</span>
            <span className="text-sm font-medium">{orientation}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Resolution:</span>
            <span className="text-sm font-medium">{resolution} DPI</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Faces detected:</span>
            <span className="text-sm font-medium">{faceCount}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Compliance score:</span>
            <span className="text-sm font-medium">{complianceScore}%</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => handleExport('pdf')}
            className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <div className="text-sm font-medium">PDF</div>
            <div className="text-xs opacity-90">Print Ready</div>
          </button>
          <button
            onClick={() => handleExport('png')}
            className="px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <div className="text-sm font-medium">PNG</div>
            <div className="text-xs opacity-90">High Quality</div>
          </button>
          <button
            onClick={() => handleExport('jpg')}
            className="px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            <div className="text-sm font-medium">JPG</div>
            <div className="text-xs opacity-90">Web Ready</div>
          </button>
        </div>

        <button
          onClick={() => setIsOpen(false)}
          className="w-full mt-4 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
