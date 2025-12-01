'use client'

import { useState, useEffect, useRef } from 'react'
import { Download, Search, Filter, ChevronDown, ChevronUp } from 'lucide-react'
import { StickyHeader } from '@/components/mobile/sticky-header'
import { Card } from '@/components/mobile/card'
import { BottomSheet } from '@/components/mobile/bottom-sheet'
import { useToast } from '@/lib/hooks/use-toast'

interface AuditLog {
  id: number
  user_id: string
  action: string
  table_name: string
  record_id: number
  old_values?: Record<string, unknown>
  new_values?: Record<string, unknown>
  created_at: string
}

export function AuditLogsClient() {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [hasMore, setHasMore] = useState(true)
  const [offset, setOffset] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [filters, setFilters] = useState({
    table_name: '',
    action: '',
    start_date: '',
    end_date: '',
  })
  const [expandedLogId, setExpandedLogId] = useState<number | null>(null)
  const observerTarget = useRef<HTMLDivElement>(null)
  const { toast } = useToast()

  const limit = 50

  useEffect(() => {
    fetchLogs(true)
  }, [filters])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasMore && !isLoading) {
          fetchLogs(false)
        }
      },
      { threshold: 0.1 }
    )

    if (observerTarget.current) {
      observer.observe(observerTarget.current)
    }

    return () => observer.disconnect()
  }, [hasMore, isLoading, offset])

  const fetchLogs = async (reset: boolean = false) => {
    try {
      setIsLoading(true)
      const currentOffset = reset ? 0 : offset

      const params = new URLSearchParams({
        limit: limit.toString(),
        offset: currentOffset.toString(),
      })

      if (filters.table_name) params.append('table_name', filters.table_name)
      if (filters.action) params.append('action', filters.action)
      if (filters.start_date) params.append('start_date', filters.start_date)
      if (filters.end_date) params.append('end_date', filters.end_date)

      const response = await fetch(`/api/admin/audit-logs?${params}`)

      if (!response.ok) {
        throw new Error('Failed to fetch audit logs')
      }

      const data = await response.json()

      if (reset) {
        setLogs(data.logs)
        setOffset(limit)
      } else {
        setLogs((prev) => [...prev, ...data.logs])
        setOffset((prev) => prev + limit)
      }

      setHasMore(data.logs.length === limit)
    } catch (error) {
      console.error('Error fetching audit logs:', error)
      toast({
        title: 'Error',
        description: 'Failed to load audit logs',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleExport = async () => {
    try {
      const params = new URLSearchParams({ format: 'csv' })

      if (filters.table_name) params.append('table_name', filters.table_name)
      if (filters.action) params.append('action', filters.action)
      if (filters.start_date) params.append('start_date', filters.start_date)
      if (filters.end_date) params.append('end_date', filters.end_date)

      const response = await fetch(`/api/admin/audit-logs?${params}`)

      if (!response.ok) {
        throw new Error('Failed to export audit logs')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `audit-logs-${new Date().toISOString()}.csv`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast({
        title: 'Success',
        description: 'Audit logs exported successfully',
      })
    } catch (error) {
      console.error('Error exporting audit logs:', error)
      toast({
        title: 'Error',
        description: 'Failed to export audit logs',
        variant: 'destructive',
      })
    }
  }

  const applyFilters = (newFilters: typeof filters) => {
    setFilters(newFilters)
    setIsFilterOpen(false)
  }

  const clearFilters = () => {
    setFilters({
      table_name: '',
      action: '',
      start_date: '',
      end_date: '',
    })
    setIsFilterOpen(false)
  }

  const filteredLogs = logs.filter((log) => {
    if (!searchQuery) return true
    const query = searchQuery.toLowerCase()
    return (
      log.action.toLowerCase().includes(query) ||
      log.table_name.toLowerCase().includes(query) ||
      log.user_id.toLowerCase().includes(query)
    )
  })

  const hasActiveFilters =
    filters.table_name ||
    filters.action ||
    filters.start_date ||
    filters.end_date

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <StickyHeader
        title="Audit Logs"
        showBackButton={true}
        actions={
          <>
            <button
              onClick={() => setIsFilterOpen(true)}
              className="p-2 hover:bg-gray-100 rounded-full relative"
            >
              <Filter className="h-5 w-5" />
              {hasActiveFilters && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-blue-600 rounded-full"></span>
              )}
            </button>
            <button
              onClick={handleExport}
              className="p-2 hover:bg-gray-100 rounded-full"
            >
              <Download className="h-5 w-5" />
            </button>
          </>
        }
      />

      <div className="p-4">
        {/* Search Bar */}
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search logs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Active Filters */}
        {hasActiveFilters && (
          <div className="mb-4 flex flex-wrap gap-2">
            {filters.table_name && (
              <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                Table: {filters.table_name}
              </span>
            )}
            {filters.action && (
              <span className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full">
                Action: {filters.action}
              </span>
            )}
            {filters.start_date && (
              <span className="px-3 py-1 bg-purple-100 text-purple-800 text-sm rounded-full">
                From: {new Date(filters.start_date).toLocaleDateString()}
              </span>
            )}
            {filters.end_date && (
              <span className="px-3 py-1 bg-purple-100 text-purple-800 text-sm rounded-full">
                To: {new Date(filters.end_date).toLocaleDateString()}
              </span>
            )}
          </div>
        )}

        {/* Logs Timeline */}
        {isLoading && logs.length === 0 ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-lg p-4 shadow-sm animate-pulse"
              >
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">No audit logs found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredLogs.map((log) => (
              <AuditLogCard
                key={log.id}
                log={log}
                isExpanded={expandedLogId === log.id}
                onToggle={() =>
                  setExpandedLogId(expandedLogId === log.id ? null : log.id)
                }
              />
            ))}

            {/* Infinite Scroll Trigger */}
            {hasMore && (
              <div ref={observerTarget} className="py-4 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Filter Bottom Sheet */}
      <FilterSheet
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        filters={filters}
        onApply={applyFilters}
        onClear={clearFilters}
      />
    </div>
  )
}

interface AuditLogCardProps {
  log: AuditLog
  isExpanded: boolean
  onToggle: () => void
}

function AuditLogCard({ log, isExpanded, onToggle }: AuditLogCardProps) {
  const getActionColor = (action: string) => {
    switch (action.toLowerCase()) {
      case 'insert':
      case 'create':
        return 'bg-green-100 text-green-800'
      case 'update':
        return 'bg-blue-100 text-blue-800'
      case 'delete':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return {
      date: date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      time: date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    }
  }

  const { date, time } = formatDate(log.created_at)

  return (
    <Card onClick={onToggle} className="p-4">
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-1">
              <span
                className={`px-2 py-0.5 text-xs font-medium rounded-full ${getActionColor(log.action)}`}
              >
                {log.action.toUpperCase()}
              </span>
              <span className="text-sm text-gray-600">{log.table_name}</span>
            </div>
            <p className="text-xs text-gray-500">
              Record ID: {log.record_id} • User: {log.user_id.slice(0, 8)}...
            </p>
          </div>
          <div className="text-right ml-2">
            <p className="text-xs text-gray-500">{date}</p>
            <p className="text-xs text-gray-500">{time}</p>
          </div>
        </div>

        {/* Expanded Details */}
        {isExpanded && (
          <div className="pt-3 border-t space-y-3">
            {/* User ID */}
            <div>
              <p className="text-xs font-medium text-gray-700 mb-1">User ID</p>
              <p className="text-sm text-gray-900 font-mono break-all">
                {log.user_id}
              </p>
            </div>

            {/* Old Values */}
            {log.old_values && Object.keys(log.old_values).length > 0 && (
              <div>
                <p className="text-xs font-medium text-gray-700 mb-1">
                  Old Values
                </p>
                <pre className="text-xs bg-gray-50 p-2 rounded overflow-x-auto">
                  {JSON.stringify(log.old_values, null, 2)}
                </pre>
              </div>
            )}

            {/* New Values */}
            {log.new_values && Object.keys(log.new_values).length > 0 && (
              <div>
                <p className="text-xs font-medium text-gray-700 mb-1">
                  New Values
                </p>
                <pre className="text-xs bg-gray-50 p-2 rounded overflow-x-auto">
                  {JSON.stringify(log.new_values, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}

        {/* Expand/Collapse Indicator */}
        <div className="flex justify-center pt-2">
          {isExpanded ? (
            <ChevronUp className="h-4 w-4 text-gray-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-gray-400" />
          )}
        </div>
      </div>
    </Card>
  )
}

interface FilterSheetProps {
  isOpen: boolean
  onClose: () => void
  filters: {
    table_name: string
    action: string
    start_date: string
    end_date: string
  }
  onApply: (filters: any) => void
  onClear: () => void
}

function FilterSheet({
  isOpen,
  onClose,
  filters,
  onApply,
  onClear,
}: FilterSheetProps) {
  const [localFilters, setLocalFilters] = useState(filters)

  useEffect(() => {
    setLocalFilters(filters)
  }, [filters])

  const handleApply = () => {
    onApply(localFilters)
  }

  const tables = [
    'needs',
    'donations',
    'requests',
    'collection_points',
    'dispatches',
    'coordinator_areas',
  ]

  const actions = ['INSERT', 'UPDATE', 'DELETE']

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Filter Logs">
      <div className="space-y-6">
        {/* Table Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Table
          </label>
          <select
            value={localFilters.table_name}
            onChange={(e) =>
              setLocalFilters({ ...localFilters, table_name: e.target.value })
            }
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Tables</option>
            {tables.map((table) => (
              <option key={table} value={table}>
                {table}
              </option>
            ))}
          </select>
        </div>

        {/* Action */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Action
          </label>
          <select
            value={localFilters.action}
            onChange={(e) =>
              setLocalFilters({ ...localFilters, action: e.target.value })
            }
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Actions</option>
            {actions.map((action) => (
              <option key={action} value={action}>
                {action}
              </option>
            ))}
          </select>
        </div>

        {/* Date Range */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Date
            </label>
            <input
              type="date"
              value={localFilters.start_date}
              onChange={(e) =>
                setLocalFilters({ ...localFilters, start_date: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Date
            </label>
            <input
              type="date"
              value={localFilters.end_date}
              onChange={(e) =>
                setLocalFilters({ ...localFilters, end_date: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3 pt-4 border-t">
          <button
            onClick={handleApply}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700"
          >
            Apply Filters
          </button>
          <button
            onClick={onClear}
            className="w-full bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300"
          >
            Clear Filters
          </button>
        </div>
      </div>
    </BottomSheet>
  )
}
