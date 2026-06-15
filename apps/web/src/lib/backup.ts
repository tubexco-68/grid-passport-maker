import type { PassportRecord } from '@grid-passport-maker/passport-core'
import { getAllPassports } from './storage'

export function downloadJSON(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function exportSinglePassport(id: string): void {
  const records = getAllPassports()
  const record = records.find((r) => r.id === id)
  if (!record) return
  downloadJSON(record, `passport-${id}.json`)
}

export function exportAllPassports(): void {
  const records = getAllPassports()
  const timestamp = new Date().toISOString().split('T')[0]
  downloadJSON(records, `passports-backup-${timestamp}.json`)
}

export function backupData(data: unknown): void {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
  downloadJSON(data, `passport-backup-${timestamp}.json`)
}
