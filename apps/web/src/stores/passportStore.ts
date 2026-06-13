import { create } from 'zustand'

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

export const usePassportStore = create<PassportState>((set) => ({
  country: 'US',
  gridSize: 4,
  orientation: 'portrait',
  resolution: '300',
  paperSize: '3x5',
  passportImage: null,
  photos: [],
  isExporting: false,
  isAddingPhoto: false,
  setCountry: (country) => set({ country }),
  setGridSize: (gridSize) => set({ gridSize }),
  setOrientation: (orientation) => set({ orientation }),
  setResolution: (resolution) => set({ resolution }),
  setPaperSize: (paperSize) => set({ paperSize }),
  setPassportImage: (passportImage) => set({ passportImage }),
  addPhoto: (photo) => set((s) => ({ photos: [...s.photos, photo] })),
  removePhoto: (id) => set((s) => ({ photos: s.photos.filter((p) => p.id !== id) })),
  setExporting: (isExporting) => set({ isExporting }),
  setAddingPhoto: (isAddingPhoto) => set({ isAddingPhoto }),
}))
