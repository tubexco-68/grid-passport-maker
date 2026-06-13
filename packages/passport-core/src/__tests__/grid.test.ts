import { describe, it, expect } from 'vitest'
import { calculateGrid, findPassportSize, getPassportSize, getPaperSize, GRID_OPTIONS, PASSPORT_SIZES, PAPER_SIZES, PAPER_3x5, PAPER_4x6, PAPER_A4 } from '../index'

describe('calculateGrid', () => {
  const passportWidth = 413
  const passportHeight = 531
  const paperWidth = 1200
  const paperHeight = 1800

  it('returns correct grid for 2x2 (4 photos)', () => {
    const result = calculateGrid(passportWidth, passportHeight, 4, paperWidth, paperHeight, 10)
    expect(result).not.toBeNull()
    expect(result!.cols).toBe(2)
    expect(result!.rows).toBe(2)
    expect(result!.positions).toHaveLength(4)
    expect(result!.paperWidth).toBe(paperWidth)
    expect(result!.paperHeight).toBe(paperHeight)
  })

  it('returns correct grid for 3x4 (12 photos)', () => {
    const result = calculateGrid(passportWidth, passportHeight, 12, paperWidth, paperHeight, 10)
    expect(result).not.toBeNull()
    expect(result!.cols).toBe(3)
    expect(result!.rows).toBe(4)
    expect(result!.positions).toHaveLength(12)
  })

  it('centers grid on paper', () => {
    const result = calculateGrid(passportWidth, passportHeight, 4, paperWidth, paperHeight, 10)
    const cellW = passportWidth + 10
    const cellH = passportHeight + 10
    const totalW = cellW * 2
    const totalH = cellH * 2
    const expectedStartX = (paperWidth - totalW) / 2
    const expectedStartY = (paperHeight - totalH) / 2
    expect(result!.positions[0].x).toBe(expectedStartX)
    expect(result!.positions[0].y).toBe(expectedStartY)
  })

  it('returns null for unsupported count', () => {
    const result = calculateGrid(passportWidth, passportHeight, 5, paperWidth, paperHeight, 10)
    expect(result).toBeNull()
  })

  it('positions are non-overlapping', () => {
    const result = calculateGrid(passportWidth, passportHeight, 6, paperWidth, paperHeight, 10)
    expect(result).not.toBeNull()
    for (let i = 0; i < result!.positions.length; i++) {
      for (let j = i + 1; j < result!.positions.length; j++) {
        const a = result!.positions[i]
        const b = result!.positions[j]
        const noOverlap =
          a.x + a.width <= b.x || b.x + b.width <= a.x ||
          a.y + a.height <= b.y || b.y + b.height <= a.y
        expect(noOverlap).toBe(true)
      }
    }
  })
})

describe('findPassportSize', () => {
  it('finds USA by key', () => {
    const size = findPassportSize('USA')
    expect(size).not.toBeNull()
    expect(size!.country).toBe('USA')
    expect(size!.countryCode).toBe('US')
  })

  it('finds by countryCode fallback', () => {
    const size = findPassportSize('US')
    expect(size).not.toBeNull()
    expect(size!.countryCode).toBe('US')
  })

  it('returns null for unknown country', () => {
    const size = findPassportSize('Narnia')
    expect(size).toBeNull()
  })
})

describe('getPassportSize', () => {
  it('returns 300dpi dimensions for US', () => {
    const size = getPassportSize('USA', '300')
    expect(size.width).toBe(600)
    expect(size.height).toBe(600)
    expect(size.orientation).toBe('portrait')
  })

  it('returns 600dpi dimensions for UK', () => {
    const size = getPassportSize('UK', '600')
    expect(size.width).toBe(827)
    expect(size.height).toBe(1062)
  })

  it('throws for unknown country', () => {
    expect(() => getPassportSize('Unknown')).toThrow()
  })
})

describe('PASSPORT_SIZES', () => {
  it('has all expected countries', () => {
    const countries = Object.keys(PASSPORT_SIZES)
    expect(countries).toContain('USA')
    expect(countries).toContain('UK')
    expect(countries).toContain('Canada')
    expect(countries).toContain('China')
    expect(countries).toContain('Brazil')
  })

  it('each size has required fields', () => {
    for (const key of Object.keys(PASSPORT_SIZES)) {
      const size = PASSPORT_SIZES[key as keyof typeof PASSPORT_SIZES]
      expect(size.sizeMm.width).toBeGreaterThan(0)
      expect(size.sizeMm.height).toBeGreaterThan(0)
      expect(size.sizePx300.width).toBeGreaterThan(0)
      expect(size.sizePx300.height).toBeGreaterThan(0)
      expect(size.bgColor).toBeTruthy()
      expect(['portrait', 'landscape']).toContain(size.orientation)
    }
  })
})

describe('GRID_OPTIONS', () => {
  it('has expected grid configurations', () => {
    expect(GRID_OPTIONS[4].cols).toBe(2)
    expect(GRID_OPTIONS[4].rows).toBe(2)
    expect(GRID_OPTIONS[9].cols).toBe(3)
    expect(GRID_OPTIONS[9].rows).toBe(3)
    expect(GRID_OPTIONS[12].cols).toBe(3)
    expect(GRID_OPTIONS[12].rows).toBe(4)
  })
})

describe('calculateGrid with orientation', () => {
  const passportWidth = 413
  const passportHeight = 531

  it('positions differ when paper dimensions are swapped (landscape)', () => {
    const portrait = calculateGrid(passportWidth, passportHeight, 4, 900, 1500, 10)
    const landscape = calculateGrid(passportWidth, passportHeight, 4, 1500, 900, 10)
    expect(portrait).not.toBeNull()
    expect(landscape).not.toBeNull()
    expect(portrait!.positions[0].x).not.toBe(landscape!.positions[0].x)
    expect(portrait!.positions[0].y).not.toBe(landscape!.positions[0].y)
    expect(portrait!.paperWidth).toBe(900)
    expect(portrait!.paperHeight).toBe(1500)
    expect(landscape!.paperWidth).toBe(1500)
    expect(landscape!.paperHeight).toBe(900)
  })
})

describe('PAPER_SIZES', () => {
  it('has 3x5, 4x6, and A4', () => {
    expect(Object.keys(PAPER_SIZES)).toEqual(['3x5', '4x6', 'A4'])
  })

  it('3x5 has correct dimensions at 300dpi', () => {
    const p = PAPER_SIZES['3x5']
    expect(p.px300.width).toBe(900)
    expect(p.px300.height).toBe(1500)
    expect(p.inches.width).toBe(3)
    expect(p.inches.height).toBe(5)
  })

  it('4x6 has correct dimensions at 300dpi', () => {
    const p = PAPER_SIZES['4x6']
    expect(p.px300.width).toBe(1200)
    expect(p.px300.height).toBe(1800)
  })

  it('A4 has correct dimensions at 300dpi', () => {
    const p = PAPER_SIZES['A4']
    expect(p.px300.width).toBe(2480)
    expect(p.px300.height).toBe(3508)
  })
})

describe('getPaperSize', () => {
  it('returns 3x5 300dpi dimensions', () => {
    const dim = getPaperSize('3x5', '300')
    expect(dim.width).toBe(900)
    expect(dim.height).toBe(1500)
  })

  it('returns 4x6 600dpi dimensions', () => {
    const dim = getPaperSize('4x6', '600')
    expect(dim.width).toBe(2400)
    expect(dim.height).toBe(3600)
  })

  it('defaults to 300dpi', () => {
    const dim = getPaperSize('A4')
    expect(dim.width).toBe(2480)
    expect(dim.height).toBe(3508)
  })

  it('throws for unknown paper size', () => {
    expect(() => getPaperSize('unknown')).toThrow()
  })
})
