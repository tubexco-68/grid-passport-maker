import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { PassportForm } from '../../components/passport/PassportForm'

const mockSafeParse = vi.fn()

vi.mock('@grid-passport-maker/passport-core', () => ({
  PassportDataSchema: {
    safeParse: (...args: any[]) => mockSafeParse(...args),
  },
}))

describe('PassportForm', () => {
  beforeEach(() => {
    mockSafeParse.mockReset()
  })

  it('renders the create form title when no initial data', () => {
    render(<PassportForm onSubmit={() => {}} />)
    expect(screen.getByText('Create Passport')).toBeTruthy()
  })

  it('renders the edit form title when initialData provided', () => {
    render(
      <PassportForm
        initialData={{
          fullName: 'Jane Doe',
          passportNumber: 'AB1234567',
          dateOfBirth: '1990-01-15',
          nationality: 'US',
        }}
        onSubmit={() => {}}
      />
    )
    expect(screen.getByText('Edit Passport')).toBeTruthy()
  })

  it('populates fields from initialData', () => {
    render(
      <PassportForm
        initialData={{
          fullName: 'Jane Doe',
          passportNumber: 'AB1234567',
          dateOfBirth: '1990-01-15',
          nationality: 'US',
          gender: 'F',
        }}
        onSubmit={() => {}}
      />
    )
    const nameInput = screen.getByPlaceholderText('Enter full name') as HTMLInputElement
    expect(nameInput.value).toBe('Jane Doe')
    const numInput = screen.getByPlaceholderText('E.g. AB1234567') as HTMLInputElement
    expect(numInput.value).toBe('AB1234567')
  })

  it('calls onSubmit when form is valid', () => {
    mockSafeParse.mockReturnValue({
      success: true,
      data: {
        fullName: 'John Smith',
        passportNumber: 'AB1234567',
        dateOfBirth: '1985-06-20',
        nationality: 'UK',
      },
    })

    const onSubmit = vi.fn()
    render(<PassportForm onSubmit={onSubmit} />)

    fireEvent.change(screen.getByPlaceholderText('Enter full name'), {
      target: { value: 'John Smith' },
    })
    fireEvent.change(screen.getByPlaceholderText('E.g. AB1234567'), {
      target: { value: 'AB1234567' },
    })

    fireEvent.submit(screen.getByRole('button', { name: /save passport/i }))
    expect(onSubmit).toHaveBeenCalled()
  })

  it('shows validation errors on invalid submit', () => {
    mockSafeParse.mockReturnValue({
      success: false,
      error: {
        issues: [
          { path: ['fullName'], message: 'Full name is required' },
        ],
      },
    })

    render(<PassportForm onSubmit={() => {}} />)
    fireEvent.submit(screen.getByRole('button', { name: /save passport/i }))
    expect(screen.getByText('Full name is required')).toBeTruthy()
  })

  it('calls onCancel when cancel button is clicked', () => {
    const onCancel = vi.fn()
    render(<PassportForm onSubmit={() => {}} onCancel={onCancel} />)
    fireEvent.click(screen.getByRole('button', { name: /cancel/i }))
    expect(onCancel).toHaveBeenCalled()
  })

  it('calls onDraftChange on field change', () => {
    const onDraftChange = vi.fn()
    render(<PassportForm onSubmit={() => {}} onDraftChange={onDraftChange} />)
    fireEvent.change(screen.getByPlaceholderText('Enter full name'), {
      target: { value: 'Draft Name' },
    })
    expect(onDraftChange).toHaveBeenCalled()
  })

  it('shows remove photo button when photo preview exists', () => {
    render(
      <PassportForm
        initialData={{
          fullName: 'Test',
          passportNumber: 'AB1234567',
          dateOfBirth: '1990-01-01',
          nationality: 'US',
          photo: 'data:image/png;base64,fake',
        }}
        onSubmit={() => {}}
      />
    )
    expect(screen.getByText('×')).toBeTruthy()
  })
})
