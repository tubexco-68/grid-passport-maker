import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { Header } from '../../components/layout/Header'
import { usePassportStore } from '../../stores/passportStore'
import { useDarkMode } from '../../hooks/useDarkMode'

vi.mock('../../stores/passportStore', () => ({
  usePassportStore: vi.fn(),
}))

vi.mock('../../hooks/useDarkMode', () => ({
  useDarkMode: vi.fn(),
}))

vi.mock('../../components/ui/Button', () => ({
  Button: ({ children, onClick, disabled, ...props }: any) => (
    <button onClick={onClick} disabled={disabled} {...props}>{children}</button>
  ),
}))

describe('Header', () => {
  beforeEach(() => {
    vi.mocked(usePassportStore).mockReturnValue({ photos: [], isExporting: false })
    vi.mocked(useDarkMode).mockReturnValue({ isDark: false, toggle: vi.fn() })
  })

  it('renders app title', () => {
    render(<Header onMenuClick={() => {}} onExport={() => {}} />)
    expect(screen.getByText('Grid Passport Maker AI')).toBeInTheDocument()
  })

  it('shows subtitle', () => {
    render(<Header onMenuClick={() => {}} onExport={() => {}} />)
    expect(screen.getByText('Passport photo layout tool')).toBeInTheDocument()
  })

  it('shows photo count', () => {
    vi.mocked(usePassportStore).mockReturnValue({ photos: [{ id: '1', dataUrl: '', file: new File([], 'a.jpg') }], isExporting: false })
    render(<Header onMenuClick={() => {}} onExport={() => {}} />)
    expect(screen.getByText('1 photo loaded')).toBeInTheDocument()
  })

  it('shows plural photo count', () => {
    vi.mocked(usePassportStore).mockReturnValue({
      photos: [
        { id: '1', dataUrl: '', file: new File([], 'a.jpg') },
        { id: '2', dataUrl: '', file: new File([], 'b.jpg') },
      ],
      isExporting: false,
    })
    render(<Header onMenuClick={() => {}} onExport={() => {}} />)
    expect(screen.getByText('2 photos loaded')).toBeInTheDocument()
  })

  it('shows export button enabled when photos exist', () => {
    vi.mocked(usePassportStore).mockReturnValue({ photos: [{ id: '1', dataUrl: '', file: new File([], 'a.jpg') }], isExporting: false })
    render(<Header onMenuClick={() => {}} onExport={() => {}} />)
    expect(screen.getByText('Export PDF')).toBeInTheDocument()
  })

  it('shows exporting state', () => {
    vi.mocked(usePassportStore).mockReturnValue({ photos: [{ id: '1', dataUrl: '', file: new File([], 'a.jpg') }], isExporting: true })
    render(<Header onMenuClick={() => {}} onExport={() => {}} />)
    expect(screen.getByText('Exporting...')).toBeInTheDocument()
  })

  it('calls onExport on button click', () => {
    vi.mocked(usePassportStore).mockReturnValue({ photos: [{ id: '1', dataUrl: '', file: new File([], 'a.jpg') }], isExporting: false })
    const onExport = vi.fn()
    render(<Header onMenuClick={() => {}} onExport={onExport} />)
    fireEvent.click(screen.getByText('Export PDF'))
    expect(onExport).toHaveBeenCalled()
  })

  it('calls onMenuClick when hamburger is clicked', () => {
    const onMenuClick = vi.fn()
    render(<Header onMenuClick={onMenuClick} onExport={() => {}} />)
    fireEvent.click(screen.getByLabelText('Toggle menu'))
    expect(onMenuClick).toHaveBeenCalled()
  })

  it('shows dark mode toggle with correct aria-label in light mode', () => {
    render(<Header onMenuClick={() => {}} onExport={() => {}} />)
    expect(screen.getByLabelText('Switch to dark mode')).toBeInTheDocument()
  })

  it('shows dark mode toggle with correct aria-label in dark mode', () => {
    vi.mocked(useDarkMode).mockReturnValue({ isDark: true, toggle: vi.fn() })
    render(<Header onMenuClick={() => {}} onExport={() => {}} />)
    expect(screen.getByLabelText('Switch to light mode')).toBeInTheDocument()
  })

  it('calls toggleDark on dark mode button click', () => {
    const toggle = vi.fn()
    vi.mocked(useDarkMode).mockReturnValue({ isDark: false, toggle })
    render(<Header onMenuClick={() => {}} onExport={() => {}} />)
    fireEvent.click(screen.getByLabelText('Switch to dark mode'))
    expect(toggle).toHaveBeenCalled()
  })

  it('disables export button when no photos', () => {
    render(<Header onMenuClick={() => {}} onExport={() => {}} />)
    const btn = screen.getByText('Export PDF')
    expect(btn.closest('button')).toBeDisabled()
  })
})
