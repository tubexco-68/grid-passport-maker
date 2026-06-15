import type { PassportRecord, PassportData } from '@grid-passport-maker/passport-core'
import { PassportRecordSchema } from '@grid-passport-maker/passport-core'
import { generatePassportId } from './idGenerator'

const STORAGE_KEY = 'grid-passport-maker-records'

function getAllRecordsRaw(): PassportRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
  } catch {
    return []
  }
}

function persistRecords(records: PassportRecord[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
}

export function savePassport(data: PassportData): PassportRecord {
  const now = new Date().toISOString()
  const record: PassportRecord = {
    id: generatePassportId(),
    createdAt: now,
    updatedAt: now,
    data,
  }
  const validated = PassportRecordSchema.parse(record)
  const records = getAllRecordsRaw()
  records.push(validated)
  persistRecords(records)
  return validated
}

export function getPassport(id: string): PassportRecord | null {
  const records = getAllRecordsRaw()
  return records.find((r) => r.id === id) ?? null
}

export function getAllPassports(): PassportRecord[] {
  return getAllRecordsRaw()
}

export function deletePassport(id: string): boolean {
  const records = getAllRecordsRaw()
  const filtered = records.filter((r) => r.id !== id)
  if (filtered.length === records.length) return false
  persistRecords(filtered)
  return true
}

export function updatePassport(id: string, data: Partial<PassportData>): PassportRecord | null {
  const records = getAllRecordsRaw()
  const index = records.findIndex((r) => r.id === id)
  if (index === -1) return null
  const merged: PassportRecord = {
    ...records[index],
    updatedAt: new Date().toISOString(),
    data: { ...records[index].data, ...data },
  }
  const validated = PassportRecordSchema.parse(merged)
  records[index] = validated
  persistRecords(records)
  return validated
}

export function importPassports(records: PassportRecord[]): number {
  const existing = getAllRecordsRaw()
  const ids = new Set(existing.map((r) => r.id))
  let added = 0
  for (const record of records) {
    if (!ids.has(record.id)) {
      existing.push(record)
      ids.add(record.id)
      added++
    }
  }
  persistRecords(existing)
  return added
}

export function clearAllPassports(): void {
  localStorage.removeItem(STORAGE_KEY)
}
