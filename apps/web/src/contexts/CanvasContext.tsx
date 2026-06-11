import { createContext, useContext, useState, ReactNode, useCallback, useMemo } from 'react'

interface CanvasState {
  canvas: any | null
  objects: any[]
  selectedObject: any | null
  zoom: number
  panX: number
  panY: number
}

interface CanvasContextType extends CanvasState {
  setCanvas: (canvas: any | null) => void
  addObject: (object: any) => void
  removeObject: (objectId: string) => void
  setSelectedObject: (object: any | null) => void
  setZoom: (zoom: number) => void
  setPan: (x: number, y: number) => void
  clearCanvas: () => void
  exportCanvas: () => Promise<string>
}

const CanvasContext = createContext<CanvasContextType | undefined>(undefined)

export function CanvasProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CanvasState>({
    canvas: null, objects: [], selectedObject: null, zoom: 1, panX: 0, panY: 0
  })

  const setCanvas = useCallback((canvas: any | null) => setState(prev => ({ ...prev, canvas })), [])
  const addObject = useCallback((object: any) => setState(prev => ({ ...prev, objects: [...prev.objects, object] })), [])
  const removeObject = useCallback((objectId: string) => setState(prev => ({ ...prev, objects: prev.objects.filter((obj: any) => obj.id !== objectId) })), [])
  const setSelectedObject = useCallback((selectedObject: any | null) => setState(prev => ({ ...prev, selectedObject })), [])
  const setZoom = useCallback((zoom: number) => setState(prev => ({ ...prev, zoom })), [])
  const setPan = useCallback((x: number, y: number) => setState(prev => ({ ...prev, panX: x, panY: y })), [])
  const clearCanvas = useCallback(() => setState(prev => ({ ...prev, objects: [], selectedObject: null })), [])
  const exportCanvas = useCallback(async () => {
    if (!state.canvas) throw new Error('Canvas not initialized')
    return state.canvas.toDataURL()
  }, [state.canvas])

  const value = useMemo<CanvasContextType>(() => ({
    ...state, setCanvas, addObject, removeObject, setSelectedObject, setZoom, setPan, clearCanvas, exportCanvas
  }), [state, setCanvas, addObject, removeObject, setSelectedObject, setZoom, setPan, clearCanvas, exportCanvas])

  return <CanvasContext.Provider value={value}>{children}</CanvasContext.Provider>
}

export function useCanvas() {
  const context = useContext(CanvasContext)
  if (!context) throw new Error('useCanvas must be used within a CanvasProvider')
  return context
}
