/// <reference types="vite/client" />

import type { PassportData, PassportRecord } from '@grid-passport-maker/passport-core'
import type {
  SyncPayload,
  SyncResponse,
  ApiError,
  ApiConfig,
} from '../types/api'

const DEFAULT_CONFIG: ApiConfig = {
  baseUrl: import.meta.env.VITE_API_URL || '',
  headers: { 'Content-Type': 'application/json' },
}

let config: ApiConfig = { ...DEFAULT_CONFIG }

export function configureApi(newConfig: Partial<ApiConfig>) {
  config = { ...config, ...newConfig }
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${config.baseUrl}${path}`
  const res = await fetch(url, {
    ...options,
    headers: { ...config.headers, ...options.headers },
  })
  if (!res.ok) {
    const err: ApiError = await res.json().catch(() => ({
      code: res.status,
      message: res.statusText,
    }))
    throw err
  }
  return res.json()
}

export function isBackendEnabled(): boolean {
  return import.meta.env.VITE_ENABLE_BACKEND === 'true' && !!config.baseUrl
}

export async function syncPassports(
  payload: SyncPayload
): Promise<SyncResponse> {
  return request<SyncResponse>('/api/sync', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function fetchPassports(userId: string): Promise<PassportRecord[]> {
  return request<PassportRecord[]>(`/api/passports?userId=${encodeURIComponent(userId)}`)
}

export async function uploadPhoto(
  passportId: string,
  dataUrl: string
): Promise<{ url: string }> {
  const blob = await fetch(dataUrl).then((r) => r.blob())
  const form = new FormData()
  form.append('photo', blob, `${passportId}.png`)
  return request<{ url: string }>('/api/upload', {
    method: 'POST',
    body: form,
    headers: {},
  })
}

export type { SyncPayload, SyncResponse, ApiError, ApiConfig }
