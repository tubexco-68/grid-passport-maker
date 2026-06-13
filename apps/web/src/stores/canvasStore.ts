import { create } from 'zustand'

interface CanvasState {
  canvas: any | null
  objects: any[]
  selectedObject: any | null
  zoom: number
  panX: number
  panY: number
  setCanvas: (canvas: any | null) => void
  addObject: (object: any) => void
  removeObject: (objectId: string) => void
  setSelectedObject: (object: any | null) => void
  setZoom: (zoom: number) => void
  setPan: (x: number, y: number) => void
  clearCanvas: () => void
  exportCanvas: () => Promise<string>
}

export const useCanvasStore = create<CanvasState>((set, get) => ({
  canvas: null,
  objects: [],
  selectedObject: null,
  zoom: 1,
  panX: 0,
  panY: 0,
  setCanvas: (canvas) => set({ canvas }),
  addObject: (object) => set((s) => ({ objects: [...s.objects, object] })),
  removeObject: (objectId) =>
    set((s) => ({ objects: s.objects.filter((obj: any) => obj.id !== objectId) })),
  setSelectedObject: (selectedObject) => set({ selectedObject }),
  setZoom: (zoom) => set({ zoom }),
  setPan: (panX, panY) => set({ panX, panY }),
  clearCanvas: () => set({ objects: [], selectedObject: null }),
  exportCanvas: async () => {
    const { canvas } = get()
    if (!canvas) throw new Error('Canvas not initialized')
    return canvas.toDataURL()
  },
}))
