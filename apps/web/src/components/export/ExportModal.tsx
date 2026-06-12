import { useRef, useState } from 'react'
import { useCanvas } from '../../contexts/CanvasContext'
import { usePassport } from '../../contexts/PassportContext'
import { useAI } from '../../contexts/AIContext'

interface ExportModalProps {
  isOpen: boolean
  onClose: () => void
}

export function ExportModal({ isOpen, onClose }: ExportModalProps) {
  const { exportCanvas } = useCanvas()
  const { country, gridSize, paperSize, setExporting } = usePassport()
  const { complianceScore, faceCount } = useAI()
  const [exporting, setLocalExporting] = useState(false)

  const handleExport = async (format: 'png' | 'jpg') => {
    setLocalExporting(true)
    setExporting(true)
    try {
      const dataUrl = await exportCanvas()

      const link = document.createElement('a')
      link.download = `passport-grid-${country}-${paperSize}-${Date.now()}.${format}`
      link.href = dataUrl
      link.click()
      onClose()
    } catch (error) {
      console.error('Export failed:', error)
    } finally {
      setLocalExporting(false)
      setExporting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Export Passport Grid</h3>
          <button onClick={onClose} aria-label="Close" className="text-gray-400 hover:text-gray-600 p-1">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-3 mb-6">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Country:</span>
            <span className="font-medium text-gray-900">{country}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Photos per sheet:</span>
            <span className="font-medium text-gray-900">{gridSize}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Paper:</span>
            <span className="font-medium text-gray-900">{paperSize}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Faces detected:</span>
            <span className="font-medium text-gray-900">{faceCount}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Compliance:</span>
            <span className="font-medium text-gray-900">{complianceScore}%</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => handleExport('png')}
            disabled={exporting}
            className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors text-sm font-medium"
          >
            {exporting ? 'Exporting...' : 'Export PNG'}
          </button>
          <button
            onClick={() => handleExport('jpg')}
            disabled={exporting}
            className="px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors text-sm font-medium"
          >
            {exporting ? 'Exporting...' : 'Export JPG'}
          </button>
        </div>
      </div>
    </div>
  )
}
