'use client'

import { useEffect, useState } from 'react'
import { syncAllQueued, getQueuedItemsCount } from '@/lib/utils/offline-queue'

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(true)
  const [isSyncing, setIsSyncing] = useState(false)
  const [queuedCount, setQueuedCount] = useState({ donations: 0, requests: 0, total: 0 })

  useEffect(() => {
    // Set initial online status
    setIsOnline(navigator.onLine)

    // Update queued count
    const updateQueuedCount = () => {
      setQueuedCount(getQueuedItemsCount())
    }
    updateQueuedCount()

    // Listen for online/offline events
    const handleOnline = async () => {
      setIsOnline(true)
      
      // Attempt to sync queued items
      const count = getQueuedItemsCount()
      if (count.total > 0) {
        setIsSyncing(true)
        try {
          const results = await syncAllQueued()
          console.log('Sync results:', results)
          
          // Update queued count after sync
          updateQueuedCount()
          
          // Show success message if any items were synced
          const totalSynced = results.donations.success + results.requests.success
          if (totalSynced > 0) {
            console.log(`Successfully synced ${totalSynced} items`)
          }
          
          // Show error message if any items failed
          const totalFailed = results.donations.failed + results.requests.failed
          if (totalFailed > 0) {
            console.error(`Failed to sync ${totalFailed} items`)
          }
        } catch (error) {
          console.error('Sync failed:', error)
        } finally {
          setIsSyncing(false)
        }
      }
    }

    const handleOffline = () => {
      setIsOnline(false)
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    // Periodically update queued count
    const interval = setInterval(updateQueuedCount, 5000)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      clearInterval(interval)
    }
  }, [])

  return {
    isOnline,
    isSyncing,
    queuedCount,
  }
}
