import { useState, useCallback, useRef } from 'react'
import { ToastProvider, useToast } from './components/ui/toast'
import { Header } from './components/layout/Header'
import { Sidebar } from './components/layout/Sidebar'
import { MainCanvas } from './components/canvas/MainCanvas'
import { PassportProvider, usePassport } from './contexts/PassportContext'
import { CanvasProvider } from './contexts/CanvasContext'
import { AIProvider } from './contexts/AIContext'
import { CameraCapture } from './components/canvas/CameraCapture'
import { CropEditor } from './components/canvas/CropEditor'
import { ExportModal } from './components/export/ExportModal'
import { PASSPORT_COUNTRIES } from '@grid-passport-maker/passport-core'
import './App.css'

function AppContent() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isExportOpen, setIsExportOpen] = useState(false)
  const [isCameraOpen, setIsCameraOpen] = useState(false)
  const [isCropOpen, setIsCropOpen] = useState(false)
  const [pendingPhotoDataUrl, setPendingPhotoDataUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()
  const {
    setCountry, setGridSize, setOrientation, setResolution, setPaperSize,
    addPhoto, removePhoto, setExporting, photos,
    country, gridSize, orientation, resolution, paperSize
  } = usePassport()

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

  const handleExport = useCallback(() => {
    setIsExportOpen(true)
  }, [])



  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gray-100">
      <Header onMenuClick={() => setIsSidebarOpen(v => !v)} onExport={handleExport} />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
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
      </div>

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
          onClose={() => setIsExportOpen(false)}
        />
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
      <PassportProvider>
        <CanvasProvider>
          <AIProvider>
            <AppContent />
          </AIProvider>
        </CanvasProvider>
      </PassportProvider>
    </ToastProvider>
  )
}

export default App
