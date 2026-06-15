import { useState, useCallback, useRef } from 'react'
import { ToastProvider, useToast } from './components/ui/toast'
import { Header } from './components/layout/Header'
import { Sidebar } from './components/layout/Sidebar'
import { MainCanvas } from './components/canvas/MainCanvas'
import { usePassportStore } from './stores/passportStore'
import { CameraCapture } from './components/canvas/CameraCapture'
import { CropEditor } from './components/canvas/CropEditor'
import { ExportModal } from './components/export/ExportModal'
import { PASSPORT_COUNTRIES } from '@grid-passport-maker/passport-core'
import { PassportForm } from './components/passport/PassportForm'
import { PassportCard } from './components/passport/PassportCard'
import { PassportList } from './components/passport/PassportList'
import { Settings } from './components/passport/Settings'
import {
  savePassport,
  getAllPassports,
  deletePassport,
  getPassport,
  updatePassport,
} from './lib/storage'
import { useDraft } from './hooks/useDraft'
import type { PassportData, PassportRecord } from '@grid-passport-maker/passport-core'
import './App.css'

type Tab = 'photo-grid' | 'create' | 'view' | 'settings'

function PhotoGridApp({ isSidebarOpen, onSidebarClose, isExportOpen, onCloseExport }: {
  isSidebarOpen: boolean
  onSidebarClose: () => void
  isExportOpen: boolean
  onCloseExport: () => void
}) {
  const [isCameraOpen, setIsCameraOpen] = useState(false)
  const [isCropOpen, setIsCropOpen] = useState(false)
  const [pendingPhotoDataUrl, setPendingPhotoDataUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()
  const {
    setCountry, setGridSize, setOrientation, setResolution, setPaperSize,
    addPhoto, removePhoto, photos,
    country, gridSize, orientation, resolution, paperSize
  } = usePassportStore()

  const handleFilePick = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast({ title: 'Invalid file', description: 'Please upload an image', variant: 'destructive' })
      return
    }
    const reader = new FileReader()
    reader.onload = (ev) => {
      addPhoto({ id: Date.now().toString(), dataUrl: ev.target?.result as string, file })
      toast({ title: 'Photo added', description: file.name })
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }, [addPhoto, toast])

  const handleCameraCapture = useCallback((dataUrl: string) => {
    setPendingPhotoDataUrl(dataUrl)
    setIsCameraOpen(false)
    setIsCropOpen(true)
  }, [])

  const handleCropApply = useCallback((croppedDataUrl: string) => {
    const blob = dataURLToBlob(croppedDataUrl)
    const file = new File([blob], `camera-${Date.now()}.png`, { type: 'image/png' })
    addPhoto({ id: Date.now().toString(), dataUrl: croppedDataUrl, file })
    toast({ title: 'Photo captured', description: 'From camera' })
    setPendingPhotoDataUrl(null)
    setIsCropOpen(false)
  }, [addPhoto, toast])

  const handleCropClose = useCallback(() => {
    setPendingPhotoDataUrl(null)
    setIsCropOpen(false)
  }, [])

  return (
    <div className="flex flex-1 overflow-hidden">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={onSidebarClose}
        passportSizes={PASSPORT_COUNTRIES}
        onCountryChange={setCountry}
        onGridSizeChange={setGridSize}
        onOrientationChange={setOrientation}
        onResolutionChange={setResolution}
        onPaperSizeChange={setPaperSize}
        selectedCountry={country}
        selectedGridSize={gridSize}
        selectedOrientation={orientation}
        selectedResolution={resolution}
        selectedPaperSize={paperSize}
      />

      <main className="flex-1 overflow-hidden relative flex flex-col">
        <MainCanvas
          onCameraOpen={() => setIsCameraOpen(true)}
          onAddPhoto={handleFilePick}
        />
      </main>

      {photos.length > 0 && (
        <div className="bg-white border-t border-gray-200 px-4 py-2 flex items-center gap-2 overflow-x-auto shadow-sm z-10">
          {photos.map((photo) => (
            <div key={photo.id} className="relative flex-shrink-0 group">
              <img src={photo.dataUrl} alt="" className="w-10 h-10 object-cover rounded border border-gray-300" />
              <button onClick={() => removePhoto(photo.id)} className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white rounded-full text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-red-600">×</button>
            </div>
          ))}
        </div>
      )}

      <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleFileChange} />

      {isCameraOpen && (
        <CameraCapture
          onCapture={handleCameraCapture}
          onClose={() => setIsCameraOpen(false)}
        />
      )}

      {isCropOpen && pendingPhotoDataUrl && (
        <CropEditor
          dataUrl={pendingPhotoDataUrl}
          isOpen={isCropOpen}
          onClose={handleCropClose}
          onApply={handleCropApply}
        />
      )}

      {isExportOpen && (
        <ExportModal
          isOpen={isExportOpen}
          onClose={onCloseExport}
        />
      )}
    </div>
  )
}

function PassportCardsApp() {
  const { toast } = useToast()
  const { draft, saveDraft, clearDraft } = useDraft()
  const [records, setRecords] = useState<PassportRecord[]>(() => getAllPassports())
  const [viewingId, setViewingId] = useState<string | null>(null)
  const [editingRecord, setEditingRecord] = useState<PassportRecord | null>(null)

  const refresh = useCallback(() => {
    setRecords(getAllPassports())
    setViewingId((prev) => {
      if (prev && !getPassport(prev)) return null
      return prev
    })
  }, [])

  const handleCreate = useCallback(
    (data: PassportData) => {
      savePassport(data)
      clearDraft()
      toast({ title: 'Passport saved', description: `Created for ${data.fullName}` })
      refresh()
    },
    [toast, refresh, clearDraft]
  )

  const handleUpdate = useCallback(
    (data: PassportData) => {
      if (!editingRecord) return
      updatePassport(editingRecord.id, data)
      toast({ title: 'Passport updated', description: `Updated for ${data.fullName}` })
      setEditingRecord(null)
      refresh()
    },
    [editingRecord, toast, refresh]
  )

  const handleDelete = useCallback(
    (id: string) => {
      deletePassport(id)
      toast({ title: 'Passport deleted', description: 'Record has been removed' })
      refresh()
    },
    [toast, refresh]
  )

  const viewingRecord = viewingId ? getPassport(viewingId) : null

  if (viewingRecord) {
    return (
      <div className="flex-1 overflow-y-auto py-6">
        <div className="max-w-md mx-auto mb-4 px-4">
          <button
            onClick={() => setViewingId(null)}
            className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to list
          </button>
        </div>
        <PassportCard
          data={viewingRecord.data}
          onEdit={() => {
            setEditingRecord(viewingRecord)
            setViewingId(null)
          }}
          onDelete={() => {
            handleDelete(viewingRecord.id)
          }}
        />
      </div>
    )
  }

  if (editingRecord) {
    return (
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto mb-4 px-4 pt-6">
          <button
            onClick={() => setEditingRecord(null)}
            className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Cancel editing
          </button>
        </div>
        <PassportForm
          initialData={editingRecord.data}
          onSubmit={handleUpdate}
          onCancel={() => setEditingRecord(null)}
        />
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <PassportForm
        key={draft ? 'draft' : 'new'}
        initialData={draft || undefined}
        onSubmit={handleCreate}
        onDraftChange={saveDraft}
      />
      <PassportList
        records={records}
        onView={setViewingId}
        onEdit={(id) => {
          const record = getPassport(id)
          if (record) setEditingRecord(record)
        }}
        onDelete={handleDelete}
      />
    </div>
  )
}

function AppContent() {
  const [activeTab, setActiveTab] = useState<Tab>('photo-grid')
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isExportOpen, setIsExportOpen] = useState(false)

  const tabs: { key: Tab; label: string }[] = [
    { key: 'photo-grid', label: 'Photo Grid' },
    { key: 'create', label: 'Passport Cards' },
    { key: 'settings', label: 'Settings' },
  ]

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gray-100">
      <Header
        onMenuClick={() => setIsSidebarOpen(prev => !prev)}
        onExport={() => setIsExportOpen(true)}
      />

      <div className="bg-white border-b border-gray-200 flex px-4 gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as Tab)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.key
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'photo-grid' && (
        <PhotoGridApp
          isSidebarOpen={isSidebarOpen}
          onSidebarClose={() => setIsSidebarOpen(false)}
          isExportOpen={isExportOpen}
          onCloseExport={() => setIsExportOpen(false)}
        />
      )}
      {activeTab === 'create' && <PassportCardsApp />}
      {activeTab === 'settings' && (
        <div className="flex-1 overflow-y-auto">
          <Settings onDataChanged={() => window.location.reload()} />
        </div>
      )}
    </div>
  )
}

function dataURLToBlob(dataUrl: string): Blob {
  const parts = dataUrl.split(',')
  const mime = parts[0].match(/:(.*?);/)![1]
  const bytes = atob(parts[1])
  const arr = new Uint8Array(bytes.length)
  for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i)
  return new Blob([arr], { type: mime })
}

function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  )
}

export default App
