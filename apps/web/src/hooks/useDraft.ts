import { useState, useEffect, useCallback, useRef } from 'react'
import type { PassportData } from '@grid-passport-maker/passport-core'
import { PassportDataSchema } from '@grid-passport-maker/passport-core'

const DRAFT_KEY = 'grid-passport-maker-draft'
const AUTO_SAVE_INTERVAL = 30000

export function useDraft() {
  const [draft, setDraft] = useState<PassportData | null>(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      if (!raw) return null
      const parsed = JSON.parse(raw)
      const result = PassportDataSchema.safeParse(parsed)
      return result.success ? result.data : null
    } catch {
      return null
    }
  })
  const currentData = useRef<PassportData | null>(draft)

  const saveDraft = useCallback((data: PassportData | null) => {
    currentData.current = data
    setDraft(data)
    if (data) {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(data))
    } else {
      localStorage.removeItem(DRAFT_KEY)
    }
  }, [])

  const clearDraft = useCallback(() => {
    currentData.current = null
    setDraft(null)
    localStorage.removeItem(DRAFT_KEY)
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      if (currentData.current) {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(currentData.current))
      }
    }, AUTO_SAVE_INTERVAL)
    return () => clearInterval(interval)
  }, [])

  return { draft, saveDraft, clearDraft }
}
