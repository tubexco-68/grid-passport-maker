import { describe, it, expect } from 'vitest'
import { generatePassportId } from '../lib/idGenerator'

describe('generatePassportId', () => {
  it('generates ID starting with PAS-', () => {
    const id = generatePassportId()
    expect(id.startsWith('PAS-')).toBe(true)
  })

  it('generates unique IDs', () => {
    const ids = new Set(Array.from({ length: 100 }, () => generatePassportId()))
    expect(ids.size).toBe(100)
  })

  it('has three parts separated by hyphens', () => {
    const id = generatePassportId()
    const parts = id.split('-')
    expect(parts).toHaveLength(3)
  })
})
