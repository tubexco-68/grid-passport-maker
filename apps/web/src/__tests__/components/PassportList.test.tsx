import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { PassportList } from '../../components/passport/PassportList'

const sampleRecords = [
  {
    id: 'PAS-001',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
    data: {
      fullName: 'Alice Johnson',
      passportNumber: 'AL1234567',
      dateOfBirth: '1990-05-20',
      nationality: 'US',
    },
  },
  {
    id: 'PAS-002',
    createdAt: '2024-02-20T10:00:00Z',
    updatedAt: '2024-02-20T10:00:00Z',
    data: {
      fullName: 'Bob Smith',
      passportNumber: 'BO9876543',
      dateOfBirth: '1985-11-10',
      nationality: 'UK',
    },
  },
]

describe('PassportList', () => {
  it('shows empty state when no records', () => {
    render(<PassportList records={[]} onView={() => {}} onEdit={() => {}} onDelete={() => {}} />)
    expect(screen.getByText('No passports yet')).toBeTruthy()
  })

  it('renders all records', () => {
    render(<PassportList records={sampleRecords} onView={() => {}} onEdit={() => {}} onDelete={() => {}} />)
    expect(screen.getByText('Alice Johnson')).toBeTruthy()
    expect(screen.getByText('Bob Smith')).toBeTruthy()
  })

  it('filters records by search query', () => {
    render(<PassportList records={sampleRecords} onView={() => {}} onEdit={() => {}} onDelete={() => {}} />)
    const searchInput = screen.getByPlaceholderText(/search/i)
    fireEvent.change(searchInput, { target: { value: 'Alice' } })
    expect(screen.getByText('Alice Johnson')).toBeTruthy()
    expect(screen.queryByText('Bob Smith')).toBeNull()
  })

  it('filters by expired status', () => {
    const expiredRecord = {
      id: 'PAS-003',
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2020-01-01T00:00:00Z',
      data: {
        fullName: 'Expired User',
        passportNumber: 'EX1234567',
        dateOfBirth: '1980-01-01',
        nationality: 'US',
        expiryDate: '2020-12-31',
      },
    }
    render(
      <PassportList
        records={[...sampleRecords, expiredRecord]}
        onView={() => {}}
        onEdit={() => {}}
        onDelete={() => {}}
      />
    )
    const expiredCheckbox = screen.getByLabelText(/expired only/i)
    fireEvent.click(expiredCheckbox)
    expect(screen.getByText('Expired User')).toBeTruthy()
    expect(screen.queryByText('Alice Johnson')).toBeNull()
  })

  it('calls onView when view button clicked', () => {
    const onView = vi.fn()
    render(<PassportList records={sampleRecords} onView={onView} onEdit={() => {}} onDelete={() => {}} />)
    const viewButtons = screen.getAllByText('View')
    fireEvent.click(viewButtons[0])
    expect(onView).toHaveBeenCalledOnce()
  })

  it('calls onEdit when edit button clicked', () => {
    const onEdit = vi.fn()
    render(<PassportList records={sampleRecords} onEdit={onEdit} onView={() => {}} onDelete={() => {}} />)
    const editButtons = screen.getAllByText('Edit')
    fireEvent.click(editButtons[0])
    expect(onEdit).toHaveBeenCalledOnce()
  })

  it('shows no matches message when search yields no results', () => {
    render(<PassportList records={sampleRecords} onView={() => {}} onEdit={() => {}} onDelete={() => {}} />)
    const searchInput = screen.getByPlaceholderText(/search/i)
    fireEvent.change(searchInput, { target: { value: 'zzz_nonexistent' } })
    expect(screen.getByText(/no passports match/i)).toBeTruthy()
  })

  it('shows passport number and nationality in each row', () => {
    render(<PassportList records={sampleRecords} onView={() => {}} onEdit={() => {}} onDelete={() => {}} />)
    expect(screen.getByText(/AL1234567/)).toBeTruthy()
    expect(screen.getByText(/BO9876543/)).toBeTruthy()
  })
})
