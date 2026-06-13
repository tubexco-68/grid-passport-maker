import { useState } from 'react'
import { jsPDF } from 'jspdf'
import { useCanvasStore } from '../../stores/canvasStore'
import { usePassportStore } from '../../stores/passportStore'
import { useAIStore } from '../../stores/aiStore'
import { getPaperSize } from '@grid-passport-maker/passport-core'

const PAPER_MM: Record<string, { w: number; h: number }> = {
  '3x5': { w: 76.2, h: 127 },
  '4x6': { w: 101.6, h: 152.4 },
  'A4': { w: 210, h: 297 },
}

interface ExportModalProps {
  isOpen: boolean
  onClose: () => void
}

export function ExportModal({ isOpen, onClose }: ExportModalProps) {
  const { exportCanvas } = useCanvasStore()
  const { country, gridSize, paperSize, orientation, resolution, setExporting } = usePassportStore()
  const { complianceScore, faceCount } = useAIStore()
  const [exporting, setLocalExporting] = useState(false)

  const handleExportImage = async (format: 'png' | 'jpg') => {
    setLocalExporting(true)
    setExporting(true)
    try {
      const dataUrl = await exportCanvas()
      const ext = format === 'jpg' ? 'jpg' : 'png'
      const link = document.createElement('a')
      link.download = `passport-grid-${country}-${paperSize}-${Date.now()}.${ext}`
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

  const handlePrint = async () => {
    setLocalExporting(true)
    setExporting(true)
    try {
      const dataUrl = await exportCanvas()
      const win = window.open('', '_blank')
      if (!win) {
        const link = document.createElement('a')
        link.download = `passport-grid-${country}-${paperSize}-${Date.now()}.png`
        link.href = dataUrl
        link.click()
        return
      }
      win.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Print Passport Grid</title>
          <style>
            @page { margin: 0; size: auto; }
            body { margin: 0; display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #fff; }
            img { max-width: 100%; max-height: 100vh; object-fit: contain; }
            @media print {
              body { margin: 0; }
              img { max-width: 100%; max-height: 100vh; }
            }
          </style>
        </head>
        <body>
          <img src="${dataUrl}" onload="window.print(); window.close()" />
        </body>
        </html>
      `)
      win.document.close()
      onClose()
    } catch (error) {
      console.error('Print failed:', error)
    } finally {
      setLocalExporting(false)
      setExporting(false)
    }
  }

  const handleExportPDF = async () => {
    setLocalExporting(true)
    setExporting(true)
    try {
      const dataUrl = await exportCanvas()
      const img = new Image()
      img.src = dataUrl
      await new Promise((resolve, reject) => {
        img.onload = resolve
        img.onerror = reject
      })

      let pw = PAPER_MM[paperSize]?.w || 76.2
      let ph = PAPER_MM[paperSize]?.h || 127
      if (orientation === 'landscape') {
        ;[pw, ph] = [ph, pw]
      }

      const unit = 'mm'
      const pdf = new jsPDF({
        orientation: orientation === 'landscape' ? 'landscape' : 'portrait',
        unit,
        format: [pw, ph],
      })

      const imgAspect = img.width / img.height
      const pageAspect = pw / ph
      let imgW: number, imgH: number
      if (imgAspect > pageAspect) {
        imgW = pw
        imgH = pw / imgAspect
      } else {
        imgH = ph
        imgW = ph * imgAspect
      }
      const x = (pw - imgW) / 2
      const y = (ph - imgH) / 2

      pdf.addImage(dataUrl, 'PNG', x, y, imgW, imgH)
      pdf.save(`passport-grid-${country}-${paperSize}-${Date.now()}.pdf`)
      onClose()
    } catch (error) {
      console.error('PDF export failed:', error)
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
            <span className="font-medium text-gray-900">{paperSize} ({orientation})</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Resolution:</span>
            <span className="font-medium text-gray-900">{resolution} DPI</span>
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

        <div className="grid grid-cols-4 gap-2">
          <button
            onClick={() => handleExportImage('png')}
            disabled={exporting}
            className="px-2 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors text-sm font-medium"
          >
            {exporting ? '...' : 'PNG'}
          </button>
          <button
            onClick={() => handleExportImage('jpg')}
            disabled={exporting}
            className="px-2 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors text-sm font-medium"
          >
            {exporting ? '...' : 'JPG'}
          </button>
          <button
            onClick={handleExportPDF}
            disabled={exporting}
            className="px-2 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors text-sm font-medium"
          >
            {exporting ? '...' : 'PDF'}
          </button>
          <button
            onClick={handlePrint}
            disabled={exporting}
            className="px-2 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50 transition-colors text-sm font-medium"
          >
            {exporting ? '...' : 'Print'}
          </button>
        </div>
        <p className="text-xs text-gray-400 text-center mt-3">
          PDF & Print are sized for actual paper dimensions
        </p>
      </div>
    </div>
  )
}
