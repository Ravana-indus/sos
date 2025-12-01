'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useRequestTracking } from '@/lib/hooks/use-requests-subscription'
import { useAppTranslations } from '@/lib/hooks/use-translations'
import { PullToRefresh } from '@/components/mobile/pull-to-refresh'
import { Share2, AlertCircle } from 'lucide-react'
import type { Request } from '@/lib/types/database'

interface RequestTrackerProps {
  locale?: string
}

interface RecentCode {
  code: string
  timestamp: string
  name: string
}

const RECENT_CODES_KEY = 'recent_tracking_codes'

export function RequestTracker({}: RequestTrackerProps) {
  const t = useAppTranslations()
  const [trackingCode, setTrackingCode] = useState('')
  const [searchedCode, setSearchedCode] = useState<string | null>(null)
  const [initialRequest, setInitialRequest] = useState<Request | null>(null)
  // Initialize recentCodes from localStorage
  const [recentCodes] = useState<RecentCode[]>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(RECENT_CODES_KEY)
      if (stored) {
        try {
          return JSON.parse(stored) as RecentCode[]
        } catch (e) {
          console.error('Failed to load recent codes:', e)
        }
      }
    }
    return []
  })

  // Use real-time tracking hook
  const { request, isConnected, isConnecting } = useRequestTracking(
    searchedCode || '',
    initialRequest
  )

  const handleSearch = async () => {
    if (!trackingCode.trim()) return

    try {
      // Fetch initial request data
      const response = await fetch(`/api/requests/${trackingCode}`)
      if (response.ok) {
        const data = await response.json()
        setInitialRequest(data.data)
        setSearchedCode(trackingCode)
      } else {
        setInitialRequest(null)
        setSearchedCode(trackingCode)
      }
    } catch (error) {
      console.error('Error fetching request:', error)
      setInitialRequest(null)
    }
  }

  const handleRefresh = async () => {
    if (!searchedCode) return
    
    try {
      const response = await fetch(`/api/requests/${searchedCode}`)
      if (response.ok) {
        const data = await response.json()
        setInitialRequest(data.data)
      }
    } catch (error) {
      console.error('Error refreshing request:', error)
    }
  }

  const handleShare = async () => {
    if (request && typeof window !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share({
          title: t.request('trackTitle'),
          text: `${t.request('trackingCode')}: ${request.tracking_code}\n${t.request('status')}: ${request.status}`,
        })
      } catch (err) {
        console.error('Failed to share:', err)
      }
    }
  }

  const handleRecentCodeClick = (code: string) => {
    setTrackingCode(code)
    setSearchedCode(null)
    setInitialRequest(null)
    // Trigger search
    if (typeof document !== 'undefined') {
      setTimeout(() => {
        const btn = document.getElementById('search-button')
        btn?.click()
      }, 100)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'fulfilled':
        return 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
      case 'in-progress':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
      case 'closed':
        return 'bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-300'
      default:
        return 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300'
    }
  }

  const renderStatusTimeline = () => {
    if (!request) return null

    const statusTranslations = t.request('status') as unknown as Record<string, string>
    const statuses = [
      { key: 'pending', label: statusTranslations.pending },
      { key: 'in-progress', label: statusTranslations.inProgress },
      { key: 'fulfilled', label: statusTranslations.fulfilled },
    ]

    const currentIndex = statuses.findIndex(s => s.key === request.status)
    const isClosed = request.status === 'closed'

    return (
      <div className="space-y-4">
        <h4 className="font-medium">{t.request('status')}</h4>
        <div className="relative">
          {statuses.map((status, index) => {
            const isActive = index <= currentIndex && !isClosed
            const isCurrent = status.key === request.status

            return (
              <div key={status.key} className="flex items-start gap-3 pb-6 last:pb-0">
                {/* Timeline line */}
                {index < statuses.length - 1 && (
                  <div
                    className={`absolute left-3 top-9 h-12 w-0.5 ${
                      isActive ? 'bg-primary' : 'bg-muted'
                    }`}
                  />
                )}

                {/* Status icon */}
                <div
                  className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full ${
                    isActive
                      ? 'bg-primary'
                      : 'bg-muted'
                  }`}
                >
                  {isCurrent && (
                    <div className="h-3 w-3 rounded-full bg-white" />
                  )}
                </div>

                {/* Status label */}
                <div className="flex-1 pt-0.5">
                  <p className={`text-sm font-medium ${isActive ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {status.label}
                  </p>
                </div>
              </div>
            )
          })}

          {isClosed && (
            <div className="flex items-start gap-3">
              <div className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-gray-500">
                <div className="h-3 w-3 rounded-full bg-white" />
              </div>
              <div className="flex-1 pt-0.5">
                <p className="text-sm font-medium text-foreground">
                  {statusTranslations.closed}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Full-screen search interface */}
      <div className="sticky top-0 z-10 bg-background border-b">
        <div className="p-4 space-y-4" role="search" aria-label="Request tracking search">
          <h2 className="text-xl font-semibold">{t.request('trackTitle')}</h2>
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder={t.request('trackingCodePlaceholder')}
              value={trackingCode}
              onChange={(e) => setTrackingCode(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSearch()
                }
              }}
              className="flex-1 h-12 text-base"
            />
            <Button 
              id="search-button"
              onClick={handleSearch} 
              disabled={!trackingCode.trim()}
              className="h-12 px-6"
            >
              {t.request('track')}
            </Button>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Recent tracking codes */}
        {!searchedCode && recentCodes.length > 0 && (
          <Card className="p-4">
            <h3 className="font-medium mb-3">{t.request('recentRequests')}</h3>
            <div className="space-y-2">
              {recentCodes.slice(0, 5).map((recent) => (
                <button
                  key={recent.code}
                  onClick={() => handleRecentCodeClick(recent.code)}
                  className="w-full text-left p-3 rounded-lg border hover:bg-muted transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{recent.name}</p>
                      <p className="text-xs text-muted-foreground font-mono">{recent.code}</p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {new Date(recent.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </Card>
        )}

        {/* Request details with pull-to-refresh */}
        {searchedCode && (
          <PullToRefresh onRefresh={handleRefresh}>
            <Card className="p-4">
              {isConnecting && (
                <div className="text-center py-8 text-muted-foreground">
                  {t.common('loading')}
                </div>
              )}

              {!request && !isConnecting && (
                <div className="text-center py-8">
                  <AlertCircle className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-muted-foreground">
                    {t.request('notFound')}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {searchedCode}
                  </p>
                </div>
              )}

              {request && (
                <div className="space-y-6">
                  {/* Header with status */}
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-1">{request.display_name}</h3>
                      <p className="text-sm text-muted-foreground font-mono">
                        {request.tracking_code}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className={`rounded-full px-3 py-1 text-sm font-medium ${getStatusColor(request.status)}`}>
                        {(t.request('status') as unknown as Record<string, string>)[request.status] || request.status}
                      </div>
                      {isConnected && (
                        <span className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
                          <span className="inline-block h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                          Live
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Status timeline */}
                  {renderStatusTimeline()}

                  {/* Situation */}
                  <div>
                    <h4 className="font-medium mb-2">{t.request('situation')}</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {request.situation_description}
                    </p>
                  </div>

                  {/* Contact Information */}
                  <div>
                    <h4 className="font-medium mb-2">{t.request('personalInfo')}</h4>
                    <div className="space-y-1 text-sm">
                      {request.phone && (
                        <p className="text-muted-foreground">
                          <span className="font-medium">{t.request('phone')}:</span> {request.phone}
                        </p>
                      )}
                      <p className="text-muted-foreground">
                        <span className="font-medium">{t.request('address')}:</span> {request.address}
                      </p>
                    </div>
                  </div>

                  {/* Items Needed */}
                  <div>
                    <h4 className="font-medium mb-2">{t.request('itemsNeeded')}</h4>
                    <div className="space-y-2">
                      {Object.entries(request.items_needed as Record<string, number>).map(([item, quantity]) => (
                        <div key={item} className="flex items-center justify-between p-2 rounded-lg bg-muted">
                          <span className="text-sm">{item}</span>
                          <span className="text-sm font-semibold">{quantity as number}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Closure Reason */}
                  {request.closure_reason && (
                    <div className="rounded-lg bg-muted p-3">
                      <h4 className="font-medium mb-1 text-sm">Closure Reason</h4>
                      <p className="text-sm text-muted-foreground">
                        {request.closure_reason}
                      </p>
                    </div>
                  )}

                  {/* Share button */}
                  {typeof window !== 'undefined' && typeof navigator !== 'undefined' && 'share' in navigator && (
                    <Button
                      onClick={handleShare}
                      variant="outline"
                      className="w-full h-12"
                    >
                      <Share2 className="h-5 w-5 mr-2" />
                      {t.request('shareCode')}
                    </Button>
                  )}

                  {/* Timestamps */}
                  <div className="pt-4 border-t text-xs text-muted-foreground space-y-1">
                    <p>Created: {new Date(request.created_at).toLocaleString()}</p>
                    <p>Last Updated: {new Date(request.updated_at).toLocaleString()}</p>
                  </div>
                </div>
              )}
            </Card>
          </PullToRefresh>
        )}
      </div>
    </div>
  )
}
