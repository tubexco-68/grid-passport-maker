import { calculateGrid, getPassportSize, PAPER_3x5, PASSPORT_SIZES, PASSPORT_COUNTRIES, GRID_OPTIONS } from '@grid-passport-maker/passport-core'
import type { PassportSize, PassportCountry } from '@grid-passport-maker/passport-core'

export function usePassportCore() {
  return { calculateGrid, getPassportSize, PAPER_3x5, PASSPORT_SIZES, PASSPORT_COUNTRIES, GRID_OPTIONS }
}

export type { PassportSize, PassportCountry }
