import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { PassportCard } from '../../components/passport/PassportCard'

vi.mock('../../lib/generateQR', () => ({
  generateQRDataURL: vi.fn(() => Promise.resolve('data:image/png;base64,fakeqrcode')),
}))
vi.mock('../../lib/exportImage', () => ({
  downloadElementAsPNG: vi.fn(() => Promise.resolve()),
}))
vi.mock('../../lib/exportPDF', () => ({
  downloadPassportPDF: vi.fn(),
}))

const sampleData = {
  fullName: 'Jane Doe',
  passportNumber: 'AB1234567',
  dateOfBirth: '1990-01-15',
  nationality: 'US',
  gender: 'F' as const,
  placeOfBirth: 'New York, USA',
  issuedDate: '2020-03-10',
  expiryDate: '2030-03-09',
  address: '123 Main St, New York, NY 10001',
}

describe('PassportCard', () => {
  it('renders passport header', () => {
    render(<PassportCard data={sampleData} />)
    expect(screen.getByText('PASSPORT')).toBeInTheDocument()
    expect(screen.getAllByText('US').length).toBeGreaterThan(0)
  })

  it('displays full name', () => {
    render(<PassportCard data={sampleData} />)
    expect(screen.getByText('Jane Doe')).toBeInTheDocument()
  })

  it('displays passport number', () => {
    render(<PassportCard data={sampleData} />)
    expect(screen.getByText('AB1234567')).toBeInTheDocument()
  })

  it('shows formatted date of birth', () => {
    render(<PassportCard data={sampleData} />)
    expect(screen.getByText('Jan 15, 1990')).toBeInTheDocument()
  })

  it('shows gender when provided', () => {
    render(<PassportCard data={sampleData} />)
    expect(screen.getByText('F')).toBeInTheDocument()
  })

  it('shows place of birth', () => {
    render(<PassportCard data={sampleData} />)
    expect(screen.getByText('New York, USA')).toBeInTheDocument()
  })

  it('renders export buttons', () => {
    render(<PassportCard data={sampleData} />)
    expect(screen.getByText('Download PNG')).toBeInTheDocument()
    expect(screen.getByText('Download PDF')).toBeInTheDocument()
    expect(screen.getByText('Show QR')).toBeInTheDocument()
  })

  it('shows MRZ section', () => {
    render(<PassportCard data={sampleData} />)
    const mrzEl = document.querySelector('pre')
    expect(mrzEl).toBeTruthy()
  })

  it('renders edit button when onEdit provided', () => {
    render(<PassportCard data={sampleData} onEdit={() => {}} />)
    expect(screen.getByText('Edit')).toBeInTheDocument()
  })

  it('renders delete button when onDelete provided', () => {
    render(<PassportCard data={sampleData} onDelete={() => {}} />)
    expect(screen.getByText('Delete')).toBeInTheDocument()
  })

  it('shows formatted issue and expiry dates', () => {
    render(<PassportCard data={sampleData} />)
    expect(screen.getByText('Mar 10, 2020')).toBeInTheDocument()
    expect(screen.getByText('Mar 9, 2030')).toBeInTheDocument()
  })

  it('shows QR modal when Show QR is clicked', async () => {
    render(<PassportCard data={sampleData} />)
    fireEvent.click(screen.getByText('Show QR'))
    const qrImg = await screen.findByAltText('QR Code')
    expect(qrImg).toBeInTheDocument()
    expect(qrImg).toHaveAttribute('src', 'data:image/png;base64,fakeqrcode')
  })

  it('closes QR modal when backdrop is clicked', async () => {
    render(<PassportCard data={sampleData} />)
    fireEvent.click(screen.getByText('Show QR'))
    expect(await screen.findByAltText('QR Code')).toBeInTheDocument()
    const backdrop = document.querySelector('.fixed.inset-0')
    if (backdrop) fireEvent.click(backdrop)
    expect(screen.queryByAltText('QR Code')).not.toBeInTheDocument()
  })

  it('closes QR modal when Close button is clicked', async () => {
    render(<PassportCard data={sampleData} />)
    fireEvent.click(screen.getByText('Show QR'))
    expect(await screen.findByAltText('QR Code')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Close'))
    expect(screen.queryByAltText('QR Code')).not.toBeInTheDocument()
  })

  it('shows QR download link when QR modal is open', async () => {
    render(<PassportCard data={sampleData} />)
    fireEvent.click(screen.getByText('Show QR'))
    const downloadLink = await screen.findByText('Download QR Code')
    expect(downloadLink).toBeInTheDocument()
    expect(downloadLink).toHaveAttribute('href', 'data:image/png;base64,fakeqrcode')
  })

  it('shows placeholder when no photo provided', () => {
    const noPhoto = { ...sampleData, photo: undefined }
    render(<PassportCard data={noPhoto} />)
    expect(screen.getByText('PASSPORT')).toBeInTheDocument()
  })

  it('shows photo when provided', () => {
    const withPhoto = { ...sampleData, photo: 'data:image/png;base64,testphoto' }
    render(<PassportCard data={withPhoto} />)
    const img = screen.getByAltText('Passport photo')
    expect(img).toBeInTheDocument()
    expect(img).toHaveAttribute('src', 'data:image/png;base64,testphoto')
  })

  it('shows mrz for passport data', () => {
    render(<PassportCard data={sampleData} />)
    const pre = document.querySelector('pre')
    expect(pre?.textContent).toContain('P<US')
  })

  it('shows dash for missing address', () => {
    const noAddr = { ...sampleData, address: '' }
    render(<PassportCard data={noAddr} />)
    expect(screen.getByText('—')).toBeInTheDocument()
  })

  it('shows dash for missing gender', () => {
    const noGender = { ...sampleData, gender: '' }
    render(<PassportCard data={noGender} />)
    expect(screen.getAllByText('—').length).toBeGreaterThan(0)
  })
})
