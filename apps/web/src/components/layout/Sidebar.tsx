import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/Select'
import { Toggle } from '../ui/Toggle'
import { Button } from '../ui/Button'

interface PassportCountry {
  country: string
  countryCode: string
}

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
  passportSizes: PassportCountry[]
  onCountryChange: (country: string) => void
  onGridSizeChange: (size: number) => void
  onOrientationChange: (orientation: 'portrait' | 'landscape') => void
  onResolutionChange: (resolution: '300' | '600') => void
  onPaperSizeChange: (size: '3x5' | '4x6' | 'A4') => void
  selectedCountry: string
  selectedGridSize: number
  selectedOrientation: 'portrait' | 'landscape'
  selectedResolution: '300' | '600'
  selectedPaperSize: '3x5' | '4x6' | 'A4'
}

const PAPER_SIZES = [
  { value: '3x5', label: '3x5 inches', aspect: '3/5' },
  { value: '4x6', label: '4x6 inches', aspect: '2/3' },
  { value: 'A4', label: 'A4 (210x297mm)', aspect: '210/297' },
]

const gridOptions = [
  { value: 4, label: '2x2 (4 photos)', cols: 2, rows: 2, totalPhotos: 4 },
  { value: 6, label: '2x3 (6 photos)', cols: 2, rows: 3, totalPhotos: 6 },
  { value: 8, label: '2x4 (8 photos)', cols: 2, rows: 4, totalPhotos: 8 },
  { value: 9, label: '3x3 (9 photos)', cols: 3, rows: 3, totalPhotos: 9 },
  { value: 12, label: '3x4 (12 photos)', cols: 3, rows: 4, totalPhotos: 12 },
]

export function Sidebar({
  isOpen, onClose, passportSizes,
  onCountryChange, onGridSizeChange, onOrientationChange,
  onResolutionChange, onPaperSizeChange,
  selectedCountry, selectedGridSize, selectedOrientation,
  selectedResolution, selectedPaperSize
}: SidebarProps) {
  const selectedGrid = gridOptions.find(o => o.value === selectedGridSize)

  return (
    <>
      <button
        onClick={onClose}
        className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        style={{ display: isOpen ? 'block' : 'none' }}
      />

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-80 transform bg-white border-r border-gray-200 transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 shadow-lg lg:shadow-none',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="h-full overflow-y-auto p-5">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Controls</h2>
            <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">v1.0</span>
          </div>

          <div className="space-y-5">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle>Passport Details</CardTitle>
                <CardDescription>Select country and size</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 flex items-center justify-between">
                    Country
                    <span className="text-xs text-gray-400 font-normal">Passport standard</span>
                  </label>
                  <Select value={selectedCountry} onValueChange={onCountryChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {passportSizes.map((country) => (
                        <SelectItem key={country.countryCode} value={country.countryCode}>
                          {country.country}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Photo Size</label>
                  <div className="text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded-md border border-gray-200">
                    {selectedCountry === 'US' && '51x51mm (2x2") — Square'}
                    {selectedCountry === 'GB' && '35x45mm — Standard'}
                    {selectedCountry === 'CA' && '35x45mm — Standard'}
                    {selectedCountry === 'AU' && '35x45mm — Standard'}
                    {selectedCountry === 'IN' && '35x45mm — Standard'}
                    {selectedCountry === 'CN' && '33x48mm — Standard'}
                    {selectedCountry === 'JP' && '35x45mm — Standard'}
                    {selectedCountry === 'BR' && '50x70mm — Large'}
                    {selectedCountry === 'ZA' && '35x45mm — Standard'}
                    {selectedCountry === 'NG' && '35x45mm — Standard'}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle>Paper Size</CardTitle>
                <CardDescription>Select output paper size</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {PAPER_SIZES.map((ps) => (
                  <button
                    key={ps.value}
                    onClick={() => onPaperSizeChange(ps.value as '3x5' | '4x6' | 'A4')}
                    className={cn(
                      'w-full text-left px-4 py-3 rounded-lg border transition-all',
                      selectedPaperSize === ps.value
                        ? 'border-blue-500 bg-blue-50 shadow-sm'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{ps.label}</div>
                        <div className="text-xs text-gray-500 mt-0.5">Aspect ratio {ps.aspect}</div>
                      </div>
                      <div className={cn(
                        'w-8 h-10 rounded border flex-shrink-0',
                        selectedPaperSize === ps.value ? 'border-blue-400' : 'border-gray-300'
                      )} style={{ aspectRatio: ps.aspect }} />
                    </div>
                  </button>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle>Grid Layout</CardTitle>
                <CardDescription>Choose grid arrangement</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Photos per Sheet</label>
                  <Select value={selectedGridSize.toString()} onValueChange={(v) => onGridSizeChange(parseInt(v))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {gridOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value.toString()}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {selectedGrid && (
                  <div className="flex items-center space-x-2 text-xs text-gray-500">
                    <span className="bg-gray-100 px-2 py-1 rounded">{selectedGrid.cols} cols</span>
                    <span className="text-gray-300">×</span>
                    <span className="bg-gray-100 px-2 py-1 rounded">{selectedGrid.rows} rows</span>
                    <span className="text-gray-300">|</span>
                    <span className="bg-gray-100 px-2 py-1 rounded">{selectedGrid.totalPhotos} total</span>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle>Orientation & Resolution</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Orientation</label>
                  <div className="flex space-x-2">
                    <Toggle
                      pressed={selectedOrientation === 'portrait'}
                      onPressedChange={(pressed) => pressed && onOrientationChange('portrait')}
                      className="flex-1"
                    >
                      <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m-4-4l4 4 4-4" />
                      </svg>
                      Portrait
                    </Toggle>
                    <Toggle
                      pressed={selectedOrientation === 'landscape'}
                      onPressedChange={(pressed) => pressed && onOrientationChange('landscape')}
                      className="flex-1"
                    >
                      <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4m4 4l-4-4 4-4" />
                      </svg>
                      Landscape
                    </Toggle>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Resolution</label>
                  <div className="flex space-x-2">
                    <Toggle
                      pressed={selectedResolution === '300'}
                      onPressedChange={(pressed) => pressed && onResolutionChange('300')}
                      className="flex-1"
                    >
                      300 DPI
                    </Toggle>
                    <Toggle
                      pressed={selectedResolution === '600'}
                      onPressedChange={(pressed) => pressed && onResolutionChange('600')}
                      className="flex-1"
                    >
                      600 DPI
                    </Toggle>
                  </div>
                  <p className="text-xs text-gray-400">
                    {selectedResolution === '300' ? 'Standard quality, smaller file' : 'High quality, larger file'}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle>Mini Preview</CardTitle>
                <CardDescription>{selectedPaperSize} paper preview</CardDescription>
              </CardHeader>
              <CardContent>
                <div
                  className="bg-white border border-gray-300 rounded-lg overflow-hidden"
                  style={{ aspectRatio: PAPER_SIZES.find(p => p.value === selectedPaperSize)?.aspect || '3/5' }}
                >
                  <div className="p-2 h-full">
                    <div className="grid gap-1.5 h-full" style={{
                      gridTemplateColumns: `repeat(${selectedGrid?.cols || 2}, 1fr)`,
                      gridTemplateRows: `repeat(${selectedGrid?.rows || 2}, 1fr)`
                    }}>
                      {Array.from({ length: selectedGrid?.totalPhotos || 4 }).map((_, i) => (
                        <div key={i} className="bg-gray-50 border border-gray-200 rounded flex items-center justify-center">
                          <span className="text-[10px] text-gray-400 font-medium">{i + 1}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle>AI Tools</CardTitle>
                <CardDescription>Auto-enhancement & validation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full" variant="outline" size="sm">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Detect Faces
                </Button>
                <Button className="w-full" variant="outline" size="sm">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Remove Background
                </Button>
                <Button className="w-full" variant="outline" size="sm">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Auto-Enhance
                </Button>
                <Button className="w-full" variant="outline" size="sm">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Check Compliance
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </aside>
    </>
  )
}
