/// <reference types="vite/client" />

import en from './locales/en.json'
import fr from './locales/fr.json'

export type Locale = 'en' | 'fr'
export type TranslationKey = keyof typeof en

const translations: Record<Locale, Record<string, string>> = { en, fr }

let currentLocale: Locale = 'en'

export function setLocale(locale: Locale) {
  currentLocale = locale
  localStorage.setItem('grid-passport-maker-locale', locale)
}

export function getLocale(): Locale {
  const stored = localStorage.getItem('grid-passport-maker-locale') as Locale | null
  if (stored && stored in translations) return stored
  return 'en'
}

export function t(key: string, params?: Record<string, string | number>): string {
  const locale = getLocale()
  let val = translations[locale]?.[key] ?? translations.en[key] ?? key
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      val = val.replace(`{${k}}`, String(v))
    }
  }
  return val
}

export function useLocale() {
  return {
    locale: getLocale(),
    setLocale,
    t,
  }
}
