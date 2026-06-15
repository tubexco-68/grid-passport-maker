import { useState, useMemo, useCallback } from 'react'
import type { PassportRecord } from '@grid-passport-maker/passport-core'

interface PassportListProps {
  records: PassportRecord[]
  onView: (id: string) => void
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

export function PassportList({ records, onView, onEdit, onDelete }: PassportListProps) {
  const [search, setSearch] = useState('')
  const [filterExpired, setFilterExpired] = useState(false)

  const filtered = useMemo(() => {
    let result = records
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(
        (r) =>
          r.data.fullName.toLowerCase().includes(q) ||
          r.data.passportNumber.toLowerCase().includes(q) ||
          r.data.nationality.toLowerCase().includes(q)
      )
    }
    if (filterExpired) {
      const now = new Date()
      result = result.filter((r) => r.data.expiryDate && new Date(r.data.expiryDate) < now)
    }
    return result.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }, [records, search, filterExpired])

  const handleDelete = useCallback(
    (id: string, name: string) => {
      if (window.confirm(`Delete passport for "${name}"?`)) {
        onDelete(id)
      }
    },
    [onDelete]
  )

  if (records.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
        <p className="text-lg font-medium">No passports yet</p>
        <p className="text-sm mt-1">Create your first passport to get started</p>
      </div>
    )
  }

  return (
    <div className="px-4 py-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, passport number, or nationality..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
          <input
            type="checkbox"
            checked={filterExpired}
            onChange={(e) => setFilterExpired(e.target.checked)}
            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          Show expired only
        </label>
      </div>

      <div className="space-y-2">
        {filtered.map((record) => (
          <div
            key={record.id}
            className="flex items-center gap-4 bg-white rounded-lg border border-gray-200 px-4 py-3 hover:shadow-sm transition-shadow"
          >
            {record.data.photo ? (
              <img
                src={record.data.photo}
                alt=""
                className="w-12 h-12 rounded-full object-cover border border-gray-200"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{record.data.fullName}</p>
              <p className="text-xs text-gray-500 truncate">
                {record.data.passportNumber} · {record.data.nationality}
              </p>
              <p className="text-[10px] text-gray-400">
                Created: {new Date(record.createdAt).toLocaleDateString()}
                {record.data.expiryDate && ` · Expires: ${new Date(record.data.expiryDate).toLocaleDateString()}`}
              </p>
            </div>
            <div className="flex gap-1.5 flex-shrink-0">
              <button
                onClick={() => onView(record.id)}
                className="px-3 py-1.5 text-xs rounded-md bg-gray-50 text-gray-600 hover:bg-gray-100 font-medium transition-colors"
              >
                View
              </button>
              <button
                onClick={() => onEdit(record.id)}
                className="px-3 py-1.5 text-xs rounded-md bg-blue-50 text-blue-700 hover:bg-blue-100 font-medium transition-colors"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(record.id, record.data.fullName)}
                className="px-3 py-1.5 text-xs rounded-md bg-red-50 text-red-700 hover:bg-red-100 font-medium transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-center text-sm text-gray-400 py-8">No passports match your search</p>
      )}
    </div>
  )
}
