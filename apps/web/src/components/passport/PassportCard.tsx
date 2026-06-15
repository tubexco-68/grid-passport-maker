import { useRef, useState, useCallback } from 'react'
import type { PassportData } from '@grid-passport-maker/passport-core'
import { downloadElementAsPNG } from '../../lib/exportImage'
import { downloadPassportPDF } from '../../lib/exportPDF'
import { generateQRDataURL } from '../../lib/generateQR'

interface PassportCardProps {
  data: PassportData
  onEdit?: () => void
  onDelete?: () => void
  cardRef?: React.RefObject<HTMLDivElement | null>
}

function formatDate(dateStr: string): string {
  if (!dateStr) return '—'
  try {
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return dateStr
  }
}

function generateMRZ(data: PassportData): string {
  const name = (data.fullName || '<<<<<<<<<<<<<<<<').toUpperCase().replace(/[^A-Z0-9<]/g, '<')
  const num = (data.passportNumber || '<<<<<<<<<<').toUpperCase().replace(/[^A-Z0-9<]/g, '<')
  const nat = (data.nationality || '<<<').toUpperCase().replace(/[^A-Z0-9<]/g, '<').padEnd(3, '<').slice(0, 3)
  const dob = data.dateOfBirth ? data.dateOfBirth.replace(/-/g, '') : '<<<<<<<<'
  const gender = data.gender === 'M' ? 'M' : data.gender === 'F' ? 'F' : '<'

  const line1 = `P<${nat}${name.padEnd(39, '<')}`
  const line2 = `${num.padEnd(9, '<')}${nat}${dob}${gender}${''.padEnd(14, '<')}`

  return `${line1}\n${line2}`
}

export function PassportCard({ data, onEdit, onDelete }: PassportCardProps) {
  const localRef = useRef<HTMLDivElement>(null)
  const [qrUrl, setQrUrl] = useState<string | null>(null)
  const [exporting, setExporting] = useState<'png' | 'pdf' | 'qr' | null>(null)
  const mrz = generateMRZ(data)

  const handleDownloadPNG = useCallback(async () => {
    if (!localRef.current) return
    setExporting('png')
    try {
      const name = data.fullName.replace(/\s+/g, '_').toLowerCase()
      await downloadElementAsPNG(localRef.current, `passport-${name}.png`)
    } finally {
      setExporting('pdf')
    }
  }, [data.fullName])

  const handleDownloadPDF = useCallback(() => {
    setExporting('pdf')
    downloadPassportPDF(data)
    setExporting(null)
  }, [data])

  const handleShowQR = useCallback(async () => {
    setExporting('qr')
    try {
      const url = await generateQRDataURL(data)
      setQrUrl(url)
    } finally {
      setExporting(null)
    }
  }, [data])

  return (
    <div>
      <div
        ref={localRef}
        className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200 max-w-md mx-auto"
      >
        <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-blue-900 px-6 py-3 flex items-center justify-between">
          <div className="text-white">
            <p className="text-xs tracking-widest opacity-80">PASSPORT</p>
            <p className="text-lg font-bold tracking-wide">{data.nationality || 'UNITED NATIONS'}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-yellow-400 flex items-center justify-center">
            <svg className="w-6 h-6 text-blue-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex gap-4">
            <div className="flex-1 space-y-3">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-gray-400 font-medium">Full Name</p>
                <p className="text-sm font-semibold text-gray-900">{data.fullName}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-gray-400 font-medium">Nationality</p>
                <p className="text-sm font-semibold text-gray-900">{data.nationality}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-gray-400 font-medium">Date of Birth</p>
                  <p className="text-sm font-semibold text-gray-900">{formatDate(data.dateOfBirth)}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-gray-400 font-medium">Gender</p>
                  <p className="text-sm font-semibold text-gray-900">{data.gender || '—'}</p>
                </div>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-gray-400 font-medium">Place of Birth</p>
                <p className="text-sm font-semibold text-gray-900">{data.placeOfBirth || '—'}</p>
              </div>
            </div>
            <div className="flex-shrink-0">
              {data.photo ? (
                <img
                  src={data.photo}
                  alt="Passport photo"
                  className="w-28 h-36 object-cover rounded-lg border border-gray-200 shadow-sm"
                />
              ) : (
                <div className="w-28 h-36 bg-gray-100 rounded-lg border border-gray-200 flex items-center justify-center">
                  <svg className="w-10 h-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-100">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-gray-400 font-medium">Passport No.</p>
              <p className="text-sm font-semibold text-gray-900">{data.passportNumber}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-gray-400 font-medium">Issue Date</p>
              <p className="text-sm font-semibold text-gray-900">{formatDate(data.issuedDate || '')}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-gray-400 font-medium">Expiry Date</p>
              <p className="text-sm font-semibold text-gray-900">{formatDate(data.expiryDate || '')}</p>
            </div>
          </div>

          <div className="pt-2 border-t border-gray-100">
            <p className="text-[10px] uppercase tracking-wider text-gray-400 font-medium mb-1">Address</p>
            <p className="text-xs text-gray-600">{data.address || '—'}</p>
          </div>

          <div className="bg-gray-50 rounded-lg p-3 font-mono text-[10px] leading-relaxed text-gray-500 overflow-x-auto">
            <pre className="whitespace-pre">{mrz}</pre>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto mt-3 px-4">
        <div className="flex gap-2">
          {onEdit && (
            <button
              onClick={onEdit}
              className="flex-1 text-xs py-2 rounded-md bg-blue-50 text-blue-700 hover:bg-blue-100 font-medium transition-colors"
            >
              Edit
            </button>
          )}
          {onDelete && (
            <button
              onClick={onDelete}
              className="flex-1 text-xs py-2 rounded-md bg-red-50 text-red-700 hover:bg-red-100 font-medium transition-colors"
            >
              Delete
            </button>
          )}
        </div>

        <div className="flex gap-2 mt-2">
          <button
            onClick={handleDownloadPNG}
            disabled={exporting === 'png'}
            className="flex-1 text-xs py-2 rounded-md bg-green-50 text-green-700 hover:bg-green-100 font-medium transition-colors disabled:opacity-50"
          >
            {exporting === 'png' ? 'Capturing...' : 'Download PNG'}
          </button>
          <button
            onClick={handleDownloadPDF}
            disabled={exporting === 'pdf'}
            className="flex-1 text-xs py-2 rounded-md bg-purple-50 text-purple-700 hover:bg-purple-100 font-medium transition-colors disabled:opacity-50"
          >
            {exporting === 'pdf' ? 'Generating...' : 'Download PDF'}
          </button>
          <button
            onClick={handleShowQR}
            disabled={exporting === 'qr'}
            className="flex-1 text-xs py-2 rounded-md bg-amber-50 text-amber-700 hover:bg-amber-100 font-medium transition-colors disabled:opacity-50"
          >
            {exporting === 'qr' ? 'Generating...' : 'Show QR'}
          </button>
        </div>
      </div>

      {qrUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setQrUrl(null)}>
          <div className="bg-white rounded-xl p-6 shadow-xl max-w-xs mx-4" onClick={(e) => e.stopPropagation()}>
            <p className="text-sm font-semibold text-gray-900 text-center mb-3">Scan to Verify</p>
            <img src={qrUrl} alt="QR Code" className="w-48 h-48 mx-auto" />
            <p className="text-xs text-gray-500 text-center mt-3">Non-sensitive passport data</p>
            <a
              href={qrUrl}
              download={`passport-qr-${data.passportNumber}.png`}
              className="block text-center text-xs text-blue-600 mt-2 underline"
            >
              Download QR Code
            </a>
            <button
              onClick={() => setQrUrl(null)}
              className="w-full mt-3 text-xs py-2 rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 font-medium transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
