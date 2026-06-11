import { z } from 'zod'

export interface PassportSize {
  country: string
  countryCode: string
  sizeMm: { width: number; height: number }
  sizePx300: { width: number; height: number }
  sizePx600: { width: number; height: number }
  bgColor: string
  orientation: 'portrait' | 'landscape'
  notes: string
}

export interface GridOption {
  cols: number
  rows: number
  name: string
  totalPhotos: number
}

export interface PaperSize {
  inches: { width: number; height: number }
  mm: { width: number; height: number }
  px300: { width: number; height: number }
  px600: { width: number; height: number }
}

export interface GridPosition {
  col: number
  row: number
  x: number
  y: number
  width: number
  height: number
}

export interface PassportGrid {
  positions: GridPosition[]
  cols: number
  rows: number
  cellWidth: number
  cellHeight: number
  paperWidth: number
  paperHeight: number
}

export const GridPositionSchema = z.object({
  col: z.number(),
  row: z.number(),
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number()
})

export const PassportGridSchema = z.object({
  positions: z.array(GridPositionSchema),
  cols: z.number(),
  rows: z.number(),
  cellWidth: z.number(),
  cellHeight: z.number(),
  paperWidth: z.number(),
  paperHeight: z.number()
})
