'use client'

import { WifiOff, Wifi, Loader2 } from 'lucide-react'
import { useOnlineStatus } from '@/lib/hooks/use-online-status'
import { useState, useEffect } from 'react'

/**
 * Offline indicator component that shows when the user is offline
 * and displays queued items count
 */
export function OfflineIndicator() {
  const { isOnline, isSyncing, queuedCount } = useOnlineStatus()
  const [showReconnected, setShowReconnected] = useState(false)
  const [wasOffline, setWasOffline] = useState(false)

  useEffect(() => {
    if (!isOnline) {
      setWasOffline(true)
    } else if (wasOffline) {
      setShowReconnected(true)
      setTimeout(() => {
        setShowReconnected(false)
        setWasOffline(false)
      }, 3000)
    }
  }, [isOnline, wasOffline])

  // Don't show anything if online and not showing reconnected message
  if (isOnline && !showReconnected && !isSyncing) {
    return null
  }

  return (
    <div
      className={`fixed left-1/2 top-4 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium shadow-lg transition-all ${
        isOnline
          ? 'bg-green-500 text-white'
          : 'bg-destructive text-destructive-foreground'
      }`}
    >
      {isSyncing ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Syncing {queuedCount.total} items...</span>
        </>
      ) : isOnline ? (
        <>
          <Wifi className="h-4 w-4" />
          <span>Back online</span>
        </>
      ) : (
        <>
          <WifiOff className="h-4 w-4" />
          <span>
            You are offline
            {queuedCount.total > 0 && ` (${queuedCount.total} queued)`}
          </span>
        </>
      )}
    </div>
  )
}
