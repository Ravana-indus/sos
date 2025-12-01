'use client'

import { useEffect } from 'react'
import {
  getDonationsQueue,
  getRequestsQueue,
  removeDonationFromQueue,
  removeRequestFromQueue,
} from '@/lib/utils/offline-queue'

/**
 * Component that handles communication between service worker and offline queue
 * Must be mounted in the app layout
 */
export function OfflineSyncHandler() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return
    }

    // Handle messages from service worker
    const handleMessage = (event: MessageEvent) => {
      const { type, id } = event.data

      switch (type) {
        case 'GET_QUEUED_DONATIONS':
          // Send queued donations back to service worker
          const donations = getDonationsQueue()
          event.ports[0]?.postMessage(donations)
          break

        case 'GET_QUEUED_REQUESTS':
          // Send queued requests back to service worker
          const requests = getRequestsQueue()
          event.ports[0]?.postMessage(requests)
          break

        case 'REMOVE_QUEUED_DONATION':
          // Remove donation from queue
          if (id) {
            removeDonationFromQueue(id)
          }
          break

        case 'REMOVE_QUEUED_REQUEST':
          // Remove request from queue
          if (id) {
            removeRequestFromQueue(id)
          }
          break
      }
    }

    navigator.serviceWorker.addEventListener('message', handleMessage)

    // Register for background sync when items are queued
    const registerSync = async () => {
      if ('serviceWorker' in navigator && 'sync' in ServiceWorkerRegistration.prototype) {
        try {
          const registration = await navigator.serviceWorker.ready
          // @ts-ignore - Background Sync API may not be in TypeScript types yet
          await registration.sync.register('sync-all')
        } catch (error) {
          console.error('Failed to register sync:', error)
        }
      }
    }

    // Check for queued items periodically and register sync
    const interval = setInterval(() => {
      const donations = getDonationsQueue()
      const requests = getRequestsQueue()
      if (donations.length > 0 || requests.length > 0) {
        registerSync()
      }
    }, 30000) // Check every 30 seconds

    return () => {
      navigator.serviceWorker.removeEventListener('message', handleMessage)
      clearInterval(interval)
    }
  }, [])

  return null
}
