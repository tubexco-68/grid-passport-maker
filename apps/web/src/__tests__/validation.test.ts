import { describe, it, expect } from 'vitest'
import { PassportDataSchema, PassportRecordSchema } from '@grid-passport-maker/passport-core'

const validPassport = {
  fullName: 'John Doe',
  passportNumber: 'AB1234567',
  dateOfBirth: '1990-01-15',
  nationality: 'US',
}

describe('PassportDataSchema', () => {
  it('accepts valid passport data', () => {
    const result = PassportDataSchema.safeParse(validPassport)
    expect(result.success).toBe(true)
  })

  it('rejects empty fullName', () => {
    const result = PassportDataSchema.safeParse({ ...validPassport, fullName: '' })
    expect(result.success).toBe(false)
  })

  it('rejects invalid passport number format', () => {
    const result = PassportDataSchema.safeParse({ ...validPassport, passportNumber: 'ab#12' })
    expect(result.success).toBe(false)
  })

  it('rejects short passport number', () => {
    const result = PassportDataSchema.safeParse({ ...validPassport, passportNumber: 'AB' })
    expect(result.success).toBe(false)
  })

  it('accepts optional gender field', () => {
    const result = PassportDataSchema.safeParse({ ...validPassport, gender: 'M' })
    expect(result.success).toBe(true)
  })

  it('rejects invalid gender value', () => {
    const result = PassportDataSchema.safeParse({ ...validPassport, gender: 'X' })
    expect(result.success).toBe(false)
  })

  it('accepts all optional fields', () => {
    const result = PassportDataSchema.safeParse({
      ...validPassport,
      gender: 'F',
      photo: 'data:image/png;base64,abc123',
      issuedDate: '2024-01-01',
      expiryDate: '2034-01-01',
      placeOfBirth: 'New York',
      address: '123 Main St',
    })
    expect(result.success).toBe(true)
  })

  it('rejects missing required fields', () => {
    const result = PassportDataSchema.safeParse({})
    expect(result.success).toBe(false)
  })
})

describe('PassportRecordSchema', () => {
  it('accepts valid passport record', () => {
    const result = PassportRecordSchema.safeParse({
      id: 'PAS-ABC123-XYZ789',
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-01T00:00:00.000Z',
      data: validPassport,
    })
    expect(result.success).toBe(true)
  })

  it('rejects record without id', () => {
    const result = PassportRecordSchema.safeParse({
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-01T00:00:00.000Z',
      data: validPassport,
    })
    expect(result.success).toBe(false)
  })
})
