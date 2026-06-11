import { createContext, useContext, useState, ReactNode } from 'react'

export interface PhotoItem {
  id: string
  dataUrl: string
  file: File
}

interface PassportState {
  country: string
  gridSize: number
  orientation: 'portrait' | 'landscape'
  resolution: '300' | '600'
  paperSize: '3x5' | '4x6' | 'A4'
  passportImage: string | null
  photos: PhotoItem[]
  isExporting: boolean
  isAddingPhoto: boolean
}

interface PassportContextType extends PassportState {
  setCountry: (country: string) => void
  setGridSize: (size: number) => void
  setOrientation: (orientation: 'portrait' | 'landscape') => void
  setResolution: (resolution: '300' | '600') => void
  setPaperSize: (size: '3x5' | '4x6' | 'A4') => void
  setPassportImage: (image: string | null) => void
  addPhoto: (photo: PhotoItem) => void
  removePhoto: (id: string) => void
  setExporting: (v: boolean) => void
  setAddingPhoto: (v: boolean) => void
}

const PassportContext = createContext<PassportContextType | undefined>(undefined)

export function PassportProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PassportState>({
    country: 'US',
    gridSize: 4,
    orientation: 'portrait',
    resolution: '300',
    paperSize: '3x5',
    passportImage: null,
    photos: [],
    isExporting: false,
    isAddingPhoto: false
  })

  const value: PassportContextType = {
    ...state,
    setCountry: (country) => setState(prev => ({ ...prev, country })),
    setGridSize: (gridSize) => setState(prev => ({ ...prev, gridSize })),
    setOrientation: (orientation) => setState(prev => ({ ...prev, orientation })),
    setResolution: (resolution) => setState(prev => ({ ...prev, resolution })),
    setPaperSize: (paperSize) => setState(prev => ({ ...prev, paperSize })),
    setPassportImage: (passportImage) => setState(prev => ({ ...prev, passportImage })),
    addPhoto: (photo) => setState(prev => ({ ...prev, photos: [...prev.photos, photo] })),
    removePhoto: (id) => setState(prev => ({ ...prev, photos: prev.photos.filter(p => p.id !== id) })),
    setExporting: (isExporting) => setState(prev => ({ ...prev, isExporting })),
    setAddingPhoto: (isAddingPhoto) => setState(prev => ({ ...prev, isAddingPhoto })),
  }

  return <PassportContext.Provider value={value}>{children}</PassportContext.Provider>
}

export function usePassport() {
  const context = useContext(PassportContext)
  if (!context) throw new Error('usePassport must be used within a PassportProvider')
  return context
}
