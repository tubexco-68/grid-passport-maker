import { z } from 'zod'

export * from './validation.js'

export const PASSPORT_SIZES = {
  'USA': {
    country: 'USA',
    countryCode: 'US',
    sizeMm: { width: 51, height: 51 },
    sizePx300: { width: 600, height: 600 },
    sizePx600: { width: 1200, height: 1200 },
    bgColor: '#FFFFFF',
    orientation: 'portrait' as const,
    notes: '2x2 inches (51x51mm)'
  },
  'UK': {
    country: 'United Kingdom',
    countryCode: 'GB',
    sizeMm: { width: 35, height: 45 },
    sizePx300: { width: 413, height: 531 },
    sizePx600: { width: 827, height: 1062 },
    bgColor: '#FFFFFF',
    orientation: 'portrait' as const,
    notes: '35x45mm standard'
  },
  'Canada': {
    country: 'Canada',
    countryCode: 'CA',
    sizeMm: { width: 35, height: 45 },
    sizePx300: { width: 413, height: 531 },
    sizePx600: { width: 827, height: 1062 },
    bgColor: '#FFFFFF',
    orientation: 'portrait' as const,
    notes: '35x45mm standard'
  },
  'Australia': {
    country: 'Australia',
    countryCode: 'AU',
    sizeMm: { width: 35, height: 45 },
    sizePx300: { width: 413, height: 531 },
    sizePx600: { width: 827, height: 1062 },
    bgColor: '#FFFFFF',
    orientation: 'portrait' as const,
    notes: '35x45mm standard'
  },
  'India': {
    country: 'India',
    countryCode: 'IN',
    sizeMm: { width: 35, height: 45 },
    sizePx300: { width: 413, height: 531 },
    sizePx600: { width: 827, height: 1062 },
    bgColor: '#FFFFFF',
    orientation: 'portrait' as const,
    notes: '35x45mm standard'
  },
  'China': {
    country: 'China',
    countryCode: 'CN',
    sizeMm: { width: 33, height: 48 },
    sizePx300: { width: 390, height: 567 },
    sizePx600: { width: 780, height: 1134 },
    bgColor: '#FFFFFF',
    orientation: 'portrait' as const,
    notes: '33x48mm standard'
  },
  'Japan': {
    country: 'Japan',
    countryCode: 'JP',
    sizeMm: { width: 35, height: 45 },
    sizePx300: { width: 413, height: 531 },
    sizePx600: { width: 827, height: 1062 },
    bgColor: '#FFFFFF',
    orientation: 'portrait' as const,
    notes: '35x45mm standard'
  },
  'Brazil': {
    country: 'Brazil',
    countryCode: 'BR',
    sizeMm: { width: 50, height: 70 },
    sizePx300: { width: 591, height: 827 },
    sizePx600: { width: 1182, height: 1654 },
    bgColor: '#FFFFFF',
    orientation: 'portrait' as const,
    notes: '50x70mm standard'
  },
  'South Africa': {
    country: 'South Africa',
    countryCode: 'ZA',
    sizeMm: { width: 35, height: 45 },
    sizePx300: { width: 413, height: 531 },
    sizePx600: { width: 827, height: 1062 },
    bgColor: '#FFFFFF',
    orientation: 'portrait' as const,
    notes: '35x45mm standard'
  },
  'Nigeria': {
    country: 'Nigeria',
    countryCode: 'NG',
    sizeMm: { width: 35, height: 45 },
    sizePx300: { width: 413, height: 531 },
    sizePx600: { width: 827, height: 1062 },
    bgColor: '#FFFFFF',
    orientation: 'portrait' as const,
    notes: '35x45mm standard'
  }
} as const

type PassportSize = (typeof PASSPORT_SIZES)[keyof typeof PASSPORT_SIZES]

export type { PassportSize }

export const PASSPORT_COUNTRIES = Object.values(PASSPORT_SIZES).map(
  ({ country, countryCode }) => ({ country, countryCode })
)

export type PassportCountry = {
  country: string
  countryCode: string
}

export const GRID_OPTIONS = {
  4: { cols: 2, rows: 2, name: '2x2', totalPhotos: 4 },
  6: { cols: 2, rows: 3, name: '2x3', totalPhotos: 6 },
  8: { cols: 2, rows: 4, name: '2x4', totalPhotos: 8 },
  9: { cols: 3, rows: 3, name: '3x3', totalPhotos: 9 },
  12: { cols: 3, rows: 4, name: '3x4', totalPhotos: 12 }
} as const

type GridOption = (typeof GRID_OPTIONS)[keyof typeof GRID_OPTIONS]

export type { GridOption }

export interface PaperSize {
  inches: { width: number; height: number }
  mm: { width: number; height: number }
  px300: { width: number; height: number }
  px600: { width: number; height: number }
}

export const PAPER_3x5: PaperSize = {
  inches: { width: 3, height: 5 },
  mm: { width: 76.2, height: 127 },
  px300: { width: 900, height: 1500 },
  px600: { width: 1800, height: 3000 }
}

export const PAPER_4x6: PaperSize = {
  inches: { width: 4, height: 6 },
  mm: { width: 101.6, height: 152.4 },
  px300: { width: 1200, height: 1800 },
  px600: { width: 2400, height: 3600 }
}

export const PAPER_A4: PaperSize = {
  inches: { width: 8.27, height: 11.69 },
  mm: { width: 210, height: 297 },
  px300: { width: 2480, height: 3508 },
  px600: { width: 4960, height: 7016 }
}

export const PAPER_SIZES = {
  '3x5': PAPER_3x5,
  '4x6': PAPER_4x6,
  'A4': PAPER_A4,
} as const

export function getPaperSize(key: string, resolution: '300' | '600' = '300'): { width: number; height: number } {
  const paper = (PAPER_SIZES as any)[key]
  if (!paper) throw new Error(`Paper size not found: ${key}`)
  const px = resolution === '600' ? paper.px600 : paper.px300
  return { width: px.width, height: px.height }
}

export type PaperSizeKey = keyof typeof PAPER_SIZES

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

export function calculateGrid(
  passportWidth: number,
  passportHeight: number,
  count: number,
  paperWidth: number,
  paperHeight: number,
  margin: number = 10
): PassportGrid | null {
  if (!(count in GRID_OPTIONS)) {
    return null
  }

  const gridOpt = GRID_OPTIONS[count as keyof typeof GRID_OPTIONS]
  const cellWidth = passportWidth + margin
  const cellHeight = passportHeight + margin

  const totalGridWidth = cellWidth * gridOpt.cols
  const totalGridHeight = cellHeight * gridOpt.rows
  const startX = (paperWidth - totalGridWidth) / 2
  const startY = (paperHeight - totalGridHeight) / 2

  const positions: GridPosition[] = []

  for (let row = 0; row < gridOpt.rows; row++) {
    for (let col = 0; col < gridOpt.cols; col++) {
      const index = row * gridOpt.cols + col
      if (index >= count) break

      positions.push({
        col,
        row,
        x: startX + col * cellWidth,
        y: startY + row * cellHeight,
        width: passportWidth,
        height: passportHeight
      })
    }
    if (positions.length >= count) break
  }

  return {
    positions,
    cols: gridOpt.cols,
    rows: gridOpt.rows,
    cellWidth,
    cellHeight,
    paperWidth,
    paperHeight
  }
}

export function findPassportSize(country: string): PassportSize | null {
  return (PASSPORT_SIZES as any)[country] ||
    Object.values(PASSPORT_SIZES).find(s => s.countryCode === country) ||
    null
}

export function getPassportSize(country: string, resolution: '300' | '600' = '300'): {
  width: number
  height: number
  bgColor: string
  orientation: 'portrait' | 'landscape'
} {
  const size = findPassportSize(country)
  if (!size) {
    throw new Error(`Passport size not found for country: ${country}`)
  }

  const sizePx = resolution === '600' ? size.sizePx600 : size.sizePx300

  return {
    width: sizePx.width,
    height: sizePx.height,
    bgColor: size.bgColor,
    orientation: size.orientation
  }
}

export function calculatePhotoPosition(
  paperWidth: number,
  paperHeight: number,
  passportWidth: number,
  passportHeight: number,
  index: number,
  gridCols: number,
  gridRows: number,
  margin: number = 10
): GridPosition {
  const cellWidth = passportWidth + margin
  const cellHeight = passportHeight + margin
  const startX = (paperWidth - cellWidth * gridCols) / 2
  const startY = (paperHeight - cellHeight * gridRows) / 2

  const row = Math.floor(index / gridCols)
  const col = index % gridCols

  return {
    col,
    row,
    x: startX + col * cellWidth,
    y: startY + row * cellHeight,
    width: passportWidth,
    height: passportHeight
  }
}
