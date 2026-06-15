import { useState, useRef, useCallback } from 'react'
import type { PassportData } from '@grid-passport-maker/passport-core'
import { PassportDataSchema } from '@grid-passport-maker/passport-core'
import { Button } from '../ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'

interface PassportFormProps {
  initialData?: PassportData
  onSubmit: (data: PassportData) => void
  onCancel?: () => void
  onDraftChange?: (data: PassportData | null) => void
}

export function PassportForm({ initialData, onSubmit, onCancel, onDraftChange }: PassportFormProps) {
  const [formData, setFormData] = useState<PassportData>({
    fullName: initialData?.fullName || '',
    passportNumber: initialData?.passportNumber || '',
    dateOfBirth: initialData?.dateOfBirth || '',
    nationality: initialData?.nationality || '',
    gender: initialData?.gender || undefined,
    photo: initialData?.photo || undefined,
    issuedDate: initialData?.issuedDate || '',
    expiryDate: initialData?.expiryDate || '',
    placeOfBirth: initialData?.placeOfBirth || '',
    address: initialData?.address || '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [photoPreview, setPhotoPreview] = useState<string | null>(initialData?.photo || null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleChange = useCallback((field: keyof PassportData, value: string) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value }
      onDraftChange?.(updated)
      return updated
    })
    setErrors((prev) => {
      const next = { ...prev }
      delete next[field]
      return next
    })
  }, [onDraftChange])

  const handlePhotoUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string
      setPhotoPreview(dataUrl)
      setFormData((prev) => {
        const updated = { ...prev, photo: dataUrl }
        onDraftChange?.(updated)
        return updated
      })
    }
    reader.readAsDataURL(file)
  }, [onDraftChange])

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      const result = PassportDataSchema.safeParse(formData)
      if (!result.success) {
        const fieldErrors: Record<string, string> = {}
        for (const issue of result.error.issues) {
          const field = issue.path[0] as string
          if (!fieldErrors[field]) {
            fieldErrors[field] = issue.message
          }
        }
        setErrors(fieldErrors)
        return
      }
      onSubmit(result.data)
      setErrors({})
    },
    [formData, onSubmit]
  )

  const handleRemovePhoto = useCallback(() => {
    setPhotoPreview(null)
    setFormData((prev) => {
      const next = { ...prev }
      delete next.photo
      onDraftChange?.(next)
      return next
    })
    if (fileInputRef.current) fileInputRef.current.value = ''
  }, [onDraftChange])

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl mx-auto px-4 py-6">
      <Card>
        <CardHeader>
          <CardTitle>{initialData ? 'Edit Passport' : 'Create Passport'}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Full Name *</label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => handleChange('fullName', e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter full name"
              />
              {errors.fullName && <p className="text-xs text-red-500">{errors.fullName}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Passport Number *</label>
              <input
                type="text"
                value={formData.passportNumber}
                onChange={(e) => handleChange('passportNumber', e.target.value.toUpperCase())}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="E.g. AB1234567"
              />
              {errors.passportNumber && <p className="text-xs text-red-500">{errors.passportNumber}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Date of Birth *</label>
              <input
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {errors.dateOfBirth && <p className="text-xs text-red-500">{errors.dateOfBirth}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Nationality *</label>
              <input
                type="text"
                value={formData.nationality}
                onChange={(e) => handleChange('nationality', e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="E.g. US, UK, Canada"
              />
              {errors.nationality && <p className="text-xs text-red-500">{errors.nationality}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Gender</label>
              <select
                value={formData.gender || ''}
                onChange={(e) => handleChange('gender', e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select gender</option>
                <option value="M">Male</option>
                <option value="F">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Place of Birth</label>
              <input
                type="text"
                value={formData.placeOfBirth || ''}
                onChange={(e) => handleChange('placeOfBirth', e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="City, Country"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Issue Date</label>
              <input
                type="date"
                value={formData.issuedDate || ''}
                onChange={(e) => handleChange('issuedDate', e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Expiry Date</label>
              <input
                type="date"
                value={formData.expiryDate || ''}
                onChange={(e) => handleChange('expiryDate', e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Address</label>
            <textarea
              value={formData.address || ''}
              onChange={(e) => handleChange('address', e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={2}
              placeholder="Full address"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Photo</label>
            {photoPreview ? (
              <div className="relative inline-block">
                <img
                  src={photoPreview}
                  alt="Passport photo preview"
                  className="w-32 h-32 object-cover rounded-md border border-gray-300"
                />
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full text-sm flex items-center justify-center hover:bg-red-600"
                >
                  ×
                </button>
              </div>
            ) : (
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handlePhotoUpload}
                  className="text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit">
          {initialData ? 'Update Passport' : 'Save Passport'}
        </Button>
      </div>
    </form>
  )
}
