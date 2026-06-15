import { useCallback, useRef, useState, useEffect } from 'react'
import { PassportRecordSchema } from '@grid-passport-maker/passport-core'
import { exportAllPassports, backupData } from '../../lib/backup'
import { clearAllPassports, importPassports, getAllPassports } from '../../lib/storage'
import { Button } from '../ui/Button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card'
import { useToast } from '../ui/toast'

const AUTOBACKUP_KEY = 'grid-passport-maker-autobackup'

interface SettingsProps {
  onDataChanged: () => void
}

export function Settings({ onDataChanged }: SettingsProps) {
  const { toast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [importing, setImporting] = useState(false)
  const [autoBackup, setAutoBackup] = useState(() => localStorage.getItem(AUTOBACKUP_KEY) === 'true')

  useEffect(() => {
    localStorage.setItem(AUTOBACKUP_KEY, autoBackup.toString())
  }, [autoBackup])

  useEffect(() => {
    if (!autoBackup) return
    const interval = setInterval(() => {
      const records = getAllPassports()
      if (records.length > 0) {
        backupData(records)
      }
    }, 300000)
    return () => clearInterval(interval)
  }, [autoBackup])

  const handleExportAll = useCallback(() => {
    const records = getAllPassports()
    if (records.length === 0) {
      toast({ title: 'No data', description: 'No passports to export', variant: 'destructive' })
      return
    }
    exportAllPassports()
    toast({ title: 'Exported', description: `${records.length} passports exported` })
  }, [toast])

  const handleBackup = useCallback(() => {
    const records = getAllPassports()
    if (records.length === 0) {
      toast({ title: 'No data', description: 'No passports to back up', variant: 'destructive' })
      return
    }
    backupData(records)
    toast({ title: 'Backed up', description: `${records.length} passports backed up` })
  }, [toast])

  const handleImport = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return
      setImporting(true)
      try {
        const text = await file.text()
        const parsed = JSON.parse(text)
        const records = Array.isArray(parsed) ? parsed : [parsed]
        let validCount = 0
        const validRecords = []
        for (const record of records) {
          const result = PassportRecordSchema.safeParse(record)
          if (result.success) {
            validRecords.push(result.data)
            validCount++
          }
        }
        if (validCount === 0) {
          toast({ title: 'Import failed', description: 'No valid passport records found', variant: 'destructive' })
          return
        }
        const added = importPassports(validRecords)
        toast({
          title: 'Import complete',
          description: `${added} passports imported (${validCount - added} duplicates skipped)`,
        })
        onDataChanged()
      } catch {
        toast({ title: 'Import failed', description: 'Invalid file format', variant: 'destructive' })
      } finally {
        setImporting(false)
        e.target.value = ''
      }
    },
    [toast, onDataChanged]
  )

  const handleClearAll = useCallback(() => {
    const records = getAllPassports()
    if (records.length === 0) {
      toast({ title: 'No data', description: 'Nothing to clear', variant: 'destructive' })
      return
    }
    if (window.confirm(`Delete all ${records.length} passports? This cannot be undone.`)) {
      clearAllPassports()
      toast({ title: 'Cleared', description: 'All data has been removed' })
      onDataChanged()
    }
  }, [toast, onDataChanged])

  return (
    <div className="px-4 py-6 max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Data Management</CardTitle>
          <CardDescription>Export, import, and manage your passport data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm font-medium text-gray-700">Auto-Backup</p>
              <p className="text-xs text-gray-500">Automatically backup every 5 minutes</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={autoBackup}
                onChange={(e) => setAutoBackup(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600" />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button variant="outline" onClick={handleExportAll} className="justify-start">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export All Data
            </Button>
            <Button variant="outline" onClick={handleBackup} className="justify-start">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
              </svg>
              Create Backup
            </Button>
            <Button variant="outline" onClick={handleImport} disabled={importing} className="justify-start">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0l-4 4m4-4v12" />
              </svg>
              {importing ? 'Importing...' : 'Import Data'}
            </Button>
            <Button variant="outline" onClick={handleClearAll} className="justify-start text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Clear All Data
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>About</CardTitle>
          <CardDescription>Grid Passport Maker</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-gray-600">
          <p>Version 1.0.0</p>
          <p>A private-first digital passport ID card manager.</p>
          <p className="text-xs text-gray-400">All data is stored locally in your browser. No data is sent to any server.</p>
        </CardContent>
      </Card>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  )
}
