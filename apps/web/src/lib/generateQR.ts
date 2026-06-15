import QRCode from 'qrcode'
import type { PassportData } from '@grid-passport-maker/passport-core'

export interface QRPayload {
  fullName: string
  passportNumber: string
  nationality: string
  dateOfBirth: string
  gender?: string
}

export function toQRPayload(data: PassportData): QRPayload {
  return {
    fullName: data.fullName,
    passportNumber: data.passportNumber,
    nationality: data.nationality,
    dateOfBirth: data.dateOfBirth,
    gender: data.gender,
  }
}

export async function generateQRDataURL(data: PassportData): Promise<string> {
  const payload = toQRPayload(data)
  const json = JSON.stringify(payload)
  return QRCode.toDataURL(json, {
    width: 256,
    margin: 2,
    color: {
      dark: '#1a365d',
      light: '#ffffff',
    },
  })
}

export async function downloadQRCode(data: PassportData): Promise<void> {
  const url = await generateQRDataURL(data)
  const a = document.createElement('a')
  a.href = url
  a.download = `passport-qr-${data.passportNumber}.png`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}
