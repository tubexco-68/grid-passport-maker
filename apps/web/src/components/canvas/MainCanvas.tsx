import { useRef, useEffect, useCallback } from 'react'
import fabricModule from 'fabric'
import { useCanvas } from '../../contexts/CanvasContext'
import { usePassport } from '../../contexts/PassportContext'
import { calculateGrid, getPassportSize } from '@grid-passport-maker/passport-core'

const fabric: any = fabricModule.fabric ?? fabricModule

const PAPER_DIMS: Record<string, { w: number; h: number }> = {
  '3x5': { w: 900, h: 1500 },
  '4x6': { w: 1200, h: 1800 },
  'A4': { w: 2480, h: 3508 },
}

export function MainCanvas() {
  const canvasRef = useRef<HTMLDivElement>(null)
  const fabricRef = useRef<any>(null)
  const { setCanvas, setSelectedObject } = useCanvas()
  const { country, gridSize, resolution, paperSize, photos, addPhoto, passportImage } = usePassport()


  useEffect(() => {
    const el = canvasRef.current
    if (!el || fabricRef.current) return
    const c = document.createElement('canvas')
    c.width = 800; c.height = 1300
    el.appendChild(c)
    const fc = new fabric.Canvas(c, { width: 800, height: 1300, backgroundColor: '#f8f9fa', preserveObjectStacking: true, selection: true, allowTouchScrolling: true })
    fabricRef.current = fc
    setCanvas(fc)
    return () => { fc.dispose(); fabricRef.current = null }
  }, [setCanvas])

  const draw = useCallback(() => {
    const fc = fabricRef.current
    if (!fc) return
    try {
      const size = getPassportSize(country, resolution)
      const dim = PAPER_DIMS[paperSize] || PAPER_DIMS['3x5']
      const grid = calculateGrid(size.width, size.height, gridSize, dim.w, dim.h, 10)
      if (!grid) return
      const scale = Math.min(700 / dim.w, 1100 / dim.h)
      const cw = dim.w * scale; const ch = dim.h * scale
      fc.setWidth(cw); fc.setHeight(ch)
      fc.clear()

      fc.add(new fabric.Rect({ left: 0, top: 0, width: cw, height: ch, fill: '#fff', stroke: '#d1d5db', strokeWidth: 1, shadow: new fabric.Shadow({ color: 'rgba(0,0,0,0.12)', blur: 10, offsetX: 0, offsetY: 3 }) }))

      grid.positions.forEach((pos: any, i: number) => {
        const sx = pos.x * scale; const sy = pos.y * scale; const sw = pos.width * scale; const sh = pos.height * scale
        fc.add(new fabric.Rect({ left: sx, top: sy, width: sw, height: sh, fill: '#f9fafb', stroke: '#93c5fd', strokeWidth: 1.5, strokeDashArray: [5, 4], id: `slot-${i}`, selectable: true, hasControls: true, hasBorders: true }))
        fc.add(new fabric.Text(`Photo ${i + 1}`, { left: sx + sw / 2, top: sy + sh / 2, fontSize: 13, fill: '#9ca3af', originX: 'center', originY: 'center', selectable: false, evented: false }))
      })

      photos.forEach((p, i) => {
        if (i >= grid.positions.length) return
        const pos = grid.positions[i]
        fabric.Image.fromURL(p.dataUrl, (img: any) => {
          img.set({ left: pos.x * scale, top: pos.y * scale, width: pos.width * scale, height: pos.height * scale, originX: 'left', originY: 'top', selectable: true, hasControls: true })
          fc.add(img)
          const t = fc.getObjects().find((o: any) => o.text === `Photo ${i + 1}`)
          if (t) fc.remove(t)
          fc.renderAll()
        })
      })

      if (passportImage) {
        fc.getObjects().forEach((obj: any) => {
          if (obj.id?.startsWith('slot-')) {
            fabric.Image.fromURL(passportImage, (img: any) => {
              img.set({ left: obj.left, top: obj.top, width: obj.width, height: obj.height, originX: 'left', originY: 'top' })
              fc.add(img)
              fc.remove(obj)
              const caps = fc.getObjects().filter((o: any) => o.text?.startsWith('Photo'))
              caps.forEach((c: any) => fc.remove(c))
              fc.renderAll()
            }, { crossOrigin: 'anonymous' })
          }
        })
      }

      fc.renderAll()
    } catch (e) { console.error('Draw:', e) }
  }, [country, gridSize, resolution, paperSize, photos, passportImage, calculateGrid, getPassportSize])

  useEffect(() => { draw() }, [draw])

  useEffect(() => {
    const fc = fabricRef.current
    if (!fc) return
    const h = (e: any) => { const t = e.target; setSelectedObject(t?.id?.startsWith('slot-') ? t : null) }
    fc.on('mouse:down', h)
    return () => { fc.off('mouse:down', h) }
  }, [setSelectedObject, draw])

  const handleAddPhoto = useCallback(() => {
    const input = document.createElement('input')
    input.type = 'file'; input.accept = 'image/png,image/jpeg,image/webp'
    input.onchange = (e: any) => {
      const file = e.target?.files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = (ev) => addPhoto({ id: Date.now().toString(), dataUrl: ev.target?.result as string, file })
      reader.readAsDataURL(file)
    }
    input.click()
  }, [addPhoto])

  const dim = PAPER_DIMS[paperSize] || PAPER_DIMS['3x5']
  const size = getPassportSize(country, resolution)
  const grid = calculateGrid(size.width, size.height, gridSize, dim.w, dim.h, 10)

  return (
    <div className="h-full flex flex-col bg-gray-100">
      <div className="bg-white border-b border-gray-200 px-5 py-3 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center space-x-3">
          <h2 className="text-lg font-semibold text-gray-900">Canvas Preview</h2>
          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">{paperSize}</span>
        </div>
        <div className="flex items-center space-x-3 text-sm text-gray-500">
          <span className="bg-gray-100 px-2 py-1 rounded">{grid?.cols || 2}×{grid?.rows || 2}</span>
          <span className="bg-gray-100 px-2 py-1 rounded">{grid?.positions.length || gridSize} cells</span>
          <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded font-medium">{photos.length} placed</span>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 flex items-start justify-center">
        <div ref={canvasRef} className="shadow-xl rounded-lg overflow-hidden" />
      </div>

      <div className="bg-white border-t border-gray-200 px-5 py-3 shadow-sm z-10">
        <div className="flex items-center justify-between">
          <div className="text-sm">
            {photos.length === 0 ? (
              <span className="text-amber-600 font-medium flex items-center gap-1.5">
                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" /></svg>
                No photos added
              </span>
            ) : (
              <span className="text-gray-600">
                <strong className="text-gray-900">{photos.length}</strong> / <strong className="text-gray-900">{grid?.positions.length || gridSize}</strong> slots
                {photos.length >= (grid?.positions.length || gridSize) && <span className="ml-2 text-green-600 font-medium">✓ Full</span>}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleAddPhoto}
              className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-colors shadow-sm min-w-[120px]"
            >
              <svg className="w-4 h-4 mr-1.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
              Add Photo
            </button>
            <button
              disabled={photos.length === 0}
              className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 active:bg-green-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm min-w-[120px]"
            >
              <svg className="w-4 h-4 mr-1.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              Export PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
