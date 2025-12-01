'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { BottomSheet } from '@/components/mobile/bottom-sheet'
import { Download, FileJson, FileText, Calendar, Filter } from 'lucide-react'
import { useToast } from '@/lib/hooks/use-toast'

interface DataExportProps {
  locale: string
}

type ExportFormat = 'json' | 'csv'
type ExportType = 'all' | 'needs' | 'donations' | 'requests' | 'collection_points' | 'dispatches'

export function DataExport({ locale }: DataExportProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [format, setFormat] = useState<ExportFormat>('json')
  const [type, setType] = useState<ExportType>('all')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [isExporting, setIsExporting] = useState(false)
  const { toast } = useToast()

  const handleExport = async () => {
    try {
      setIsExporting(true)

      // Build query parameters
      const params = new URLSearchParams({
        format,
        type,
      })

      if (startDate) {
        params.append('startDate', new Date(startDate).toISOString())
      }
      if (endDate) {
        params.append('endDate', new Date(endDate).toISOString())
      }

      // Fetch export data
      const response = await fetch(`/api/export?${params.toString()}`)

      if (!response.ok) {
        throw new Error('Export failed')
      }

      // Handle download based on format
      if (format === 'json') {
        const data = await response.json()
        const blob = new Blob([JSON.stringify(data, null, 2)], {
          type: 'application/json',
        })
        downloadFile(blob, `relief-data-export-${new Date().toISOString().split('T')[0]}.json`)
      } else {
        const blob = await response.blob()
        downloadFile(blob, `relief-data-export-${new Date().toISOString().split('T')[0]}.csv`)
      }

      toast({
        title: locale === 'en' ? 'Export successful' : locale === 'si' ? 'අපනයනය සාර්ථකයි' : 'ஏற்றுமதி வெற்றிகரமானது',
        description: locale === 'en' ? 'Data has been exported successfully' : locale === 'si' ? 'දත්ත සාර්ථකව අපනයනය කර ඇත' : 'தரவு வெற்றிகரமாக ஏற்றுமதி செய்யப்பட்டது',
      })

      setIsOpen(false)
    } catch (error) {
      console.error('Export error:', error)
      toast({
        title: locale === 'en' ? 'Export failed' : locale === 'si' ? 'අපනයනය අසාර්ථකයි' : 'ஏற்றுமதி தோல்வியடைந்தது',
        description: locale === 'en' ? 'Failed to export data. Please try again.' : locale === 'si' ? 'දත්ත අපනයනය කිරීමට අසමත් විය. කරුණාකර නැවත උත්සාහ කරන්න.' : 'தரவை ஏற்றுமதி செய்ய முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
        variant: 'destructive',
      })
    } finally {
      setIsExporting(false)
    }
  }

  const downloadFile = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const getTranslation = (key: string): string => {
    const translations: Record<string, Record<string, string>> = {
      en: {
        exportData: 'Export Data',
        selectFormat: 'Select Format',
        selectType: 'Select Data Type',
        all: 'All Data',
        needs: 'Needs',
        donations: 'Donations',
        requests: 'Requests',
        collectionPoints: 'Collection Points',
        dispatches: 'Dispatches',
        dateRange: 'Date Range (Optional)',
        startDate: 'Start Date',
        endDate: 'End Date',
        export: 'Export',
        exporting: 'Exporting...',
        cancel: 'Cancel',
      },
      si: {
        exportData: 'දත්ත අපනයනය',
        selectFormat: 'ආකෘතිය තෝරන්න',
        selectType: 'දත්ත වර්ගය තෝරන්න',
        all: 'සියලු දත්ත',
        needs: 'අවශ්‍යතා',
        donations: 'පරිත්‍යාග',
        requests: 'ඉල්ලීම්',
        collectionPoints: 'එකතු කිරීමේ ස්ථාන',
        dispatches: 'යැවීම්',
        dateRange: 'දින පරාසය (විකල්ප)',
        startDate: 'ආරම්භක දිනය',
        endDate: 'අවසාන දිනය',
        export: 'අපනයනය',
        exporting: 'අපනයනය වෙමින්...',
        cancel: 'අවලංගු කරන්න',
      },
      ta: {
        exportData: 'தரவை ஏற்றுமதி செய்க',
        selectFormat: 'வடிவத்தைத் தேர்ந்தெடுக்கவும்',
        selectType: 'தரவு வகையைத் தேர்ந்தெடுக்கவும்',
        all: 'அனைத்து தரவு',
        needs: 'தேவைகள்',
        donations: 'நன்கொடைகள்',
        requests: 'கோரிக்கைகள்',
        collectionPoints: 'சேகரிப்பு புள்ளிகள்',
        dispatches: 'அனுப்புதல்கள்',
        dateRange: 'தேதி வரம்பு (விருப்பமானது)',
        startDate: 'தொடக்க தேதி',
        endDate: 'முடிவு தேதி',
        export: 'ஏற்றுமதி',
        exporting: 'ஏற்றுமதி செய்கிறது...',
        cancel: 'ரத்து செய்',
      },
    }

    return translations[locale]?.[key] || translations.en?.[key] || key
  }

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        variant="outline"
        size="default"
        className="gap-2"
      >
        <Download className="h-4 w-4" />
        <span className="hidden sm:inline">{getTranslation('exportData')}</span>
      </Button>

      <BottomSheet
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={getTranslation('exportData')}
      >
        <div className="space-y-6 p-4">
          {/* Format Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              {getTranslation('selectFormat')}
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setFormat('json')}
                className={`flex items-center justify-center gap-2 rounded-lg border-2 p-4 transition-all ${
                  format === 'json'
                    ? 'border-primary bg-primary/10'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <FileJson className="h-5 w-5" />
                <span className="font-medium">JSON</span>
              </button>
              <button
                onClick={() => setFormat('csv')}
                className={`flex items-center justify-center gap-2 rounded-lg border-2 p-4 transition-all ${
                  format === 'csv'
                    ? 'border-primary bg-primary/10'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <FileText className="h-5 w-5" />
                <span className="font-medium">CSV</span>
              </button>
            </div>
          </div>

          {/* Type Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <Filter className="h-4 w-4" />
              {getTranslation('selectType')}
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as ExportType)}
              className="w-full rounded-lg border border-gray-300 p-3 text-base focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="all">{getTranslation('all')}</option>
              <option value="needs">{getTranslation('needs')}</option>
              <option value="donations">{getTranslation('donations')}</option>
              <option value="requests">{getTranslation('requests')}</option>
              <option value="collection_points">{getTranslation('collectionPoints')}</option>
              <option value="dispatches">{getTranslation('dispatches')}</option>
            </select>
          </div>

          {/* Date Range */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              {getTranslation('dateRange')}
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-gray-600">
                  {getTranslation('startDate')}
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 p-3 text-base focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-gray-600">
                  {getTranslation('endDate')}
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 p-3 text-base focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              onClick={() => setIsOpen(false)}
              variant="outline"
              className="flex-1"
              disabled={isExporting}
            >
              {getTranslation('cancel')}
            </Button>
            <Button
              onClick={handleExport}
              className="flex-1"
              disabled={isExporting}
            >
              {isExporting ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  {getTranslation('exporting')}
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  {getTranslation('export')}
                </>
              )}
            </Button>
          </div>
        </div>
      </BottomSheet>
    </>
  )
}
