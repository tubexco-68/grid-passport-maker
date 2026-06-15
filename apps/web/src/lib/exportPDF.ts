import { jsPDF } from 'jspdf'
import type { PassportData } from '@grid-passport-maker/passport-core'

function formatDate(dateStr: string): string {
  if (!dateStr) return '—'
  try {
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return dateStr
  }
}

export function generatePassportPDF(data: PassportData): jsPDF {
  const doc = new jsPDF({ format: 'a4', unit: 'mm' })

  doc.setFontSize(18)
  doc.setTextColor(25, 60, 120)
  doc.text('PASSPORT', 105, 20, { align: 'center' })

  doc.setFontSize(10)
  doc.setTextColor(100)
  doc.text(data.nationality.toUpperCase(), 105, 27, { align: 'center' })

  doc.setDrawColor(25, 60, 120)
  doc.setLineWidth(0.5)
  doc.line(20, 32, 190, 32)

  const fields: [string, string][] = [
    ['Full Name', data.fullName],
    ['Passport Number', data.passportNumber],
    ['Nationality', data.nationality],
    ['Date of Birth', formatDate(data.dateOfBirth)],
    ['Gender', data.gender || '—'],
    ['Place of Birth', data.placeOfBirth || '—'],
    ['Issue Date', formatDate(data.issuedDate || '')],
    ['Expiry Date', formatDate(data.expiryDate || '')],
  ]

  let y = 42
  for (const [label, value] of fields) {
    doc.setFontSize(8)
    doc.setTextColor(150)
    doc.text(label.toUpperCase(), 25, y)
    doc.setFontSize(11)
    doc.setTextColor(30)
    doc.text(value, 25, y + 4)
    y += 10
  }

  if (data.address) {
    doc.setFontSize(8)
    doc.setTextColor(150)
    doc.text('ADDRESS', 25, y)
    doc.setFontSize(11)
    doc.setTextColor(30)
    doc.text(data.address, 25, y + 4)
  }

  return doc
}

export function downloadPassportPDF(data: PassportData): void {
  const doc = generatePassportPDF(data)
  const name = data.fullName.replace(/\s+/g, '_').toLowerCase()
  doc.save(`passport-${name}.pdf`)
}

export function downloadMultiplePassportsPDF(passports: PassportData[]): void {
  if (passports.length === 0) return
  const doc = new jsPDF({ format: 'a4', unit: 'mm' })

  passports.forEach((data, index) => {
    if (index > 0) doc.addPage()

    doc.setFontSize(18)
    doc.setTextColor(25, 60, 120)
    doc.text('PASSPORT', 105, 20, { align: 'center' })

    doc.setFontSize(10)
    doc.setTextColor(100)
    doc.text(data.nationality.toUpperCase(), 105, 27, { align: 'center' })

    doc.setDrawColor(25, 60, 120)
    doc.setLineWidth(0.5)
    doc.line(20, 32, 190, 32)

    const fields: [string, string][] = [
      ['Full Name', data.fullName],
      ['Passport Number', data.passportNumber],
      ['Nationality', data.nationality],
      ['Date of Birth', formatDate(data.dateOfBirth)],
      ['Gender', data.gender || '—'],
      ['Place of Birth', data.placeOfBirth || '—'],
      ['Issue Date', formatDate(data.issuedDate || '')],
      ['Expiry Date', formatDate(data.expiryDate || '')],
    ]

    let y = 42
    for (const [label, value] of fields) {
      doc.setFontSize(8)
      doc.setTextColor(150)
      doc.text(label.toUpperCase(), 25, y)
      doc.setFontSize(11)
      doc.setTextColor(30)
      doc.text(value, 25, y + 4)
      y += 10
    }

    if (data.address) {
      doc.setFontSize(8)
      doc.setTextColor(150)
      doc.text('ADDRESS', 25, y)
      doc.setFontSize(11)
      doc.setTextColor(30)
      doc.text(data.address, 25, y + 4)
    }
  })

  doc.save('passports-export.pdf')
}
