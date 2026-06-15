import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'

vi.mock('../components/layout/Header', () => ({
  Header: vi.fn(() => <div data-testid="header">Header</div>),
}))
vi.mock('../components/layout/Sidebar', () => ({
  Sidebar: vi.fn(() => <div data-testid="sidebar">Sidebar</div>),
}))
vi.mock('../components/canvas/MainCanvas', () => ({
  MainCanvas: vi.fn(() => <div data-testid="canvas">MainCanvas</div>),
}))
vi.mock('../components/passport/PassportForm', () => ({
  PassportForm: vi.fn(() => <div data-testid="passport-form">PassportForm</div>),
}))
vi.mock('../components/passport/PassportList', () => ({
  PassportList: vi.fn(() => <div data-testid="passport-list">PassportList</div>),
}))
vi.mock('../components/passport/PassportCard', () => ({
  PassportCard: vi.fn(() => <div data-testid="passport-card">PassportCard</div>),
}))
vi.mock('../components/passport/Settings', () => ({
  Settings: vi.fn(({ onDataChanged }: { onDataChanged: () => void }) => (
    <div data-testid="settings" onClick={onDataChanged}>Settings</div>
  )),
}))
vi.mock('../components/export/ExportModal', () => ({
  ExportModal: vi.fn(() => <div data-testid="export-modal">ExportModal</div>),
}))
vi.mock('../components/canvas/CameraCapture', () => ({
  CameraCapture: vi.fn(() => <div data-testid="camera">CameraCapture</div>),
}))
vi.mock('../components/canvas/CropEditor', () => ({
  CropEditor: vi.fn(() => <div data-testid="crop-editor">CropEditor</div>),
}))
vi.mock('../components/ui/toast', () => ({
  ToastProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  useToast: () => ({ toast: vi.fn() }),
}))
vi.mock('../lib/storage', () => ({
  savePassport: vi.fn(),
  getAllPassports: vi.fn(() => []),
  deletePassport: vi.fn(),
  getPassport: vi.fn(() => null),
  updatePassport: vi.fn(),
}))
vi.mock('../hooks/useDraft', () => ({
  useDraft: () => ({ draft: null, saveDraft: vi.fn(), clearDraft: vi.fn() }),
}))
vi.mock('../hooks/useDarkMode', () => ({
  useDarkMode: () => ({ isDark: false, toggle: vi.fn() }),
}))
vi.mock('@grid-passport-maker/passport-core', () => ({
  PASSPORT_COUNTRIES: [{ country: 'United States', countryCode: 'US' }],
}))

import App from '../App'

describe('App', () => {
  it('renders without crashing', () => {
    const { container } = render(<App />)
    expect(container).toBeTruthy()
  })

  it('shows all three navigation tabs', () => {
    render(<App />)
    expect(screen.getByText('Photo Grid')).toBeTruthy()
    expect(screen.getByText('Passport Cards')).toBeTruthy()
    expect(screen.getByText('Settings')).toBeTruthy()
  })

  it('renders Header component', () => {
    render(<App />)
    expect(screen.getByTestId('header')).toBeTruthy()
  })

  it('shows photo grid tab by default', () => {
    render(<App />)
    expect(screen.getByTestId('canvas')).toBeTruthy()
  })

  it('switches to settings tab on click', async () => {
    render(<App />)
    await act(async () => {
      screen.getByText('Settings').click()
    })
    await waitFor(() => {
      expect(screen.getByTestId('settings')).toBeTruthy()
    })
  })

  it('switches to passport cards tab on click', async () => {
    render(<App />)
    await act(async () => {
      screen.getByText('Passport Cards').click()
    })
    await waitFor(() => {
      expect(screen.getByTestId('passport-form')).toBeTruthy()
      expect(screen.getByTestId('passport-list')).toBeTruthy()
    })
  })
})
