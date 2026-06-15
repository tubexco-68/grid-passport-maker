import type { PassportRecord } from '@grid-passport-maker/passport-core'

export interface ApiConfig {
  baseUrl: string
  headers: Record<string, string>
}

export interface ApiError {
  code: number
  message: string
}

export interface SyncPayload {
  userId: string
  passports: PassportRecord[]
  lastSyncAt: string | null
}

export interface SyncResponse {
  ok: boolean
  merged: PassportRecord[]
  syncAt: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
}

export interface UserProfile {
  id: string
  name: string
  email: string
  createdAt: string
}
