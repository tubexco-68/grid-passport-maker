import { describe, it, expect, beforeEach } from 'vitest'
import {
  savePassport,
  getPassport,
  getAllPassports,
  deletePassport,
  updatePassport,
  clearAllPassports,
  importPassports,
} from '../lib/storage'

const validData = {
  fullName: 'John Doe',
  passportNumber: 'AB1234567',
  dateOfBirth: '1990-01-15',
  nationality: 'US',
}

beforeEach(() => {
  localStorage.clear()
})

describe('storage', () => {
  describe('savePassport', () => {
    it('saves and returns a passport record with id', () => {
      const record = savePassport(validData)
      expect(record.id).toMatch(/^PAS-/)
      expect(record.data.fullName).toBe('John Doe')
    })
  })

  describe('getPassport', () => {
    it('retrieves a saved passport by id', () => {
      const saved = savePassport(validData)
      const found = getPassport(saved.id)
      expect(found).not.toBeNull()
      expect(found!.id).toBe(saved.id)
    })

    it('returns null for unknown id', () => {
      expect(getPassport('nonexistent')).toBeNull()
    })
  })

  describe('getAllPassports', () => {
    it('returns empty array when no passports exist', () => {
      expect(getAllPassports()).toEqual([])
    })

    it('returns all saved passports', () => {
      savePassport(validData)
      savePassport({ ...validData, fullName: 'Jane Doe', passportNumber: 'CD7654321' })
      expect(getAllPassports()).toHaveLength(2)
    })
  })

  describe('deletePassport', () => {
    it('deletes an existing passport', () => {
      const saved = savePassport(validData)
      expect(deletePassport(saved.id)).toBe(true)
      expect(getPassport(saved.id)).toBeNull()
    })

    it('returns false for non-existent id', () => {
      expect(deletePassport('nonexistent')).toBe(false)
    })
  })

  describe('updatePassport', () => {
    it('updates fields on an existing passport', () => {
      const saved = savePassport(validData)
      const updated = updatePassport(saved.id, { fullName: 'John Smith' })
      expect(updated).not.toBeNull()
      expect(updated!.data.fullName).toBe('John Smith')
      expect(updated!.data.passportNumber).toBe('AB1234567')
    })

    it('returns null for non-existent id', () => {
      expect(updatePassport('nonexistent', { fullName: 'Test' })).toBeNull()
    })
  })

  describe('clearAllPassports', () => {
    it('removes all passports', () => {
      savePassport(validData)
      savePassport({ ...validData, fullName: 'Jane Doe', passportNumber: 'CD7654321' })
      clearAllPassports()
      expect(getAllPassports()).toEqual([])
    })
  })

  describe('importPassports', () => {
    it('imports new passport records', () => {
      const saved = savePassport(validData)
      const imported = importPassports([saved])
      expect(imported).toBe(0) // duplicate
    })

    it('adds new records from import', () => {
      importPassports([
        {
          id: 'PAS-TEST-001',
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
          data: { ...validData, fullName: 'Imported User' },
        },
      ])
      expect(getAllPassports()).toHaveLength(1)
    })
  })
})
