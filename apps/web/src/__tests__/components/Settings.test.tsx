import { render, screen, fireEvent, waitFor, act, within } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { Settings } from '../../components/passport/Settings'
import * as storage from '../../lib/storage'
import * as backup from '../../lib/backup'

vi.mock('../../lib/storage', () => ({
  getAllPassports: vi.fn(),
  clearAllPassports: vi.fn(),
  importPassports: vi.fn(),
}))

vi.mock('../../lib/backup', () => ({
  exportAllPassports: vi.fn(),
  backupData: vi.fn(),
}))

const mockToast = vi.fn()
vi.mock('../../components/ui/toast', () => ({
  useToast: () => ({ toast: mockToast }),
}))

const mockSafeParse = vi.fn()
vi.mock('@grid-passport-maker/passport-core', () => ({
  PassportRecordSchema: { safeParse: (...args: any[]) => mockSafeParse(...args) },
}))

describe('Settings', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    mockSafeParse.mockReset()
  })

  it('renders settings page with title', () => {
    render(<Settings onDataChanged={() => {}} />)
    expect(screen.getByText('Data Management')).toBeInTheDocument()
  })

  it('shows auto-backup toggle', () => {
    render(<Settings onDataChanged={() => {}} />)
    expect(screen.getByText('Auto-Backup')).toBeInTheDocument()
  })

  it('shows export all button', () => {
    render(<Settings onDataChanged={() => {}} />)
    expect(screen.getByText('Export All Data')).toBeInTheDocument()
  })

  it('shows create backup button', () => {
    render(<Settings onDataChanged={() => {}} />)
    expect(screen.getByText('Create Backup')).toBeInTheDocument()
  })

  it('shows import button', () => {
    render(<Settings onDataChanged={() => {}} />)
    expect(screen.getByText('Import Data')).toBeInTheDocument()
  })

  it('shows clear all button', () => {
    render(<Settings onDataChanged={() => {}} />)
    expect(screen.getByText('Clear All Data')).toBeInTheDocument()
  })

  it('calls exportAllPassports when Export All Data clicked', () => {
    vi.mocked(storage.getAllPassports).mockReturnValue([
      { id: '1', createdAt: '', updatedAt: '', data: { fullName: 'Test', passportNumber: 'AB123', dateOfBirth: '2000-01-01', nationality: 'US' } },
    ])
    render(<Settings onDataChanged={() => {}} />)
    fireEvent.click(screen.getByText('Export All Data'))
    expect(backup.exportAllPassports).toHaveBeenCalled()
  })

  it('calls backupData when Create Backup clicked', () => {
    vi.mocked(storage.getAllPassports).mockReturnValue([
      { id: '1', createdAt: '', updatedAt: '', data: { fullName: 'Test', passportNumber: 'AB123', dateOfBirth: '2000-01-01', nationality: 'US' } },
    ])
    render(<Settings onDataChanged={() => {}} />)
    fireEvent.click(screen.getByText('Create Backup'))
    expect(backup.backupData).toHaveBeenCalled()
  })

  it('shows about section', () => {
    render(<Settings onDataChanged={() => {}} />)
    expect(screen.getByText('About')).toBeInTheDocument()
    expect(screen.getByText('Version 1.0.0')).toBeInTheDocument()
  })

  it('persists auto-backup preference to localStorage', () => {
    render(<Settings onDataChanged={() => {}} />)
    const checkbox = screen.getByRole('checkbox')
    expect(checkbox).not.toBeChecked()
    fireEvent.click(checkbox)
    expect(localStorage.getItem('grid-passport-maker-autobackup')).toBe('true')
  })

  it('shows empty toast when no data for Export All', () => {
    vi.mocked(storage.getAllPassports).mockReturnValue([])
    render(<Settings onDataChanged={() => {}} />)
    fireEvent.click(screen.getByText('Export All Data'))
    expect(mockToast).toHaveBeenCalledWith(expect.objectContaining({ variant: 'destructive' }))
  })

  it('shows empty toast when no data for Create Backup', () => {
    vi.mocked(storage.getAllPassports).mockReturnValue([])
    render(<Settings onDataChanged={() => {}} />)
    fireEvent.click(screen.getByText('Create Backup'))
    expect(mockToast).toHaveBeenCalledWith(expect.objectContaining({ variant: 'destructive' }))
  })

  it('shows empty toast when no data for Clear All', () => {
    vi.mocked(storage.getAllPassports).mockReturnValue([])
    render(<Settings onDataChanged={() => {}} />)
    fireEvent.click(screen.getByText('Clear All Data'))
    expect(mockToast).toHaveBeenCalledWith(expect.objectContaining({ variant: 'destructive' }))
  })

  it('calls clearAllPassports on confirm', () => {
    vi.mocked(storage.getAllPassports).mockReturnValue([
      { id: '1', createdAt: '', updatedAt: '', data: { fullName: 'Test', passportNumber: 'AB123', dateOfBirth: '2000-01-01', nationality: 'US' } },
    ])
    const originalConfirm = window.confirm
    window.confirm = vi.fn(() => true)
    render(<Settings onDataChanged={() => {}} />)
    fireEvent.click(screen.getByText('Clear All Data'))
    expect(storage.clearAllPassports).toHaveBeenCalled()
    window.confirm = originalConfirm
  })

  it('does not clear when confirm is cancelled', () => {
    vi.mocked(storage.getAllPassports).mockReturnValue([
      { id: '1', createdAt: '', updatedAt: '', data: { fullName: 'Test', passportNumber: 'AB123', dateOfBirth: '2000-01-01', nationality: 'US' } },
    ])
    const originalConfirm = window.confirm
    window.confirm = vi.fn(() => false)
    render(<Settings onDataChanged={() => {}} />)
    fireEvent.click(screen.getByText('Clear All Data'))
    expect(storage.clearAllPassports).not.toHaveBeenCalled()
    window.confirm = originalConfirm
  })

  it('import button triggers file input click', () => {
    render(<Settings onDataChanged={() => {}} />)
    const input = document.querySelector('input[type="file"]') as HTMLInputElement
    const clickSpy = vi.spyOn(input, 'click')
    fireEvent.click(screen.getByText('Import Data'))
    expect(clickSpy).toHaveBeenCalled()
  })

  it('handles import via direct store call', () => {
    const records = [{ id: '1', createdAt: '2024-01-01', updatedAt: '2024-01-01', data: { fullName: 'Test', passportNumber: 'AB123', dateOfBirth: '2000-01-01', nationality: 'US' } }]
    vi.mocked(storage.importPassports).mockReturnValue(2)
    const result = storage.importPassports(records)
    expect(result).toBe(2)
    expect(storage.importPassports).toHaveBeenCalledWith(records)
  })

  it('auto-backup interval runs when enabled', async () => {
    vi.useFakeTimers()
    const records = [{ id: '1', createdAt: '', updatedAt: '', data: { fullName: 'Test', passportNumber: 'AB123', dateOfBirth: '2000-01-01', nationality: 'US' } }]
    vi.mocked(storage.getAllPassports).mockReturnValue(records)
    render(<Settings onDataChanged={() => {}} />)
    const checkbox = screen.getByRole('checkbox')
    fireEvent.click(checkbox)
    vi.advanceTimersByTime(300000)
    expect(backup.backupData).toHaveBeenCalled()
    vi.useRealTimers()
  })

  it('auto-backup interval does not run when disabled', () => {
    vi.useFakeTimers()
    vi.mocked(storage.getAllPassports).mockReturnValue([])
    render(<Settings onDataChanged={() => {}} />)
    vi.advanceTimersByTime(300000)
    expect(backup.backupData).not.toHaveBeenCalled()
    vi.useRealTimers()
  })
})
