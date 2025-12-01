'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

export function PWARegister() {
  const [showUpdatePrompt, setShowUpdatePrompt] = useState(false)
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(
    null
  )

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      'serviceWorker' in navigator &&
      process.env.NODE_ENV === 'production'
    ) {
      // Register service worker
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          console.log('Service Worker registered:', registration)

          // Check for updates periodically
          setInterval(
            () => {
              registration.update()
            },
            60 * 60 * 1000
          ) // Check every hour

          // Handle service worker updates
          registration.addEventListener('updatefound', () => {
            const newWorker = registration.installing
            if (newWorker) {
              newWorker.addEventListener('statechange', () => {
                if (
                  newWorker.state === 'installed' &&
                  navigator.serviceWorker.controller
                ) {
                  // New service worker available
                  setWaitingWorker(newWorker)
                  setShowUpdatePrompt(true)
                }
              })
            }
          })
        })
        .catch((error) => {
          console.error('Service Worker registration failed:', error)
        })

      // Handle controller change (new service worker activated)
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        window.location.reload()
      })
    }
  }, [])

  const handleUpdate = () => {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: 'SKIP_WAITING' })
      setShowUpdatePrompt(false)
    }
  }

  if (!showUpdatePrompt) {
    return null
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 rounded-lg bg-blue-600 p-4 text-white shadow-lg sm:left-auto sm:right-4 sm:w-96">
      <div className="mb-3">
        <h3 className="font-semibold">Update Available</h3>
        <p className="text-sm text-blue-100">
          A new version of the app is available. Update now to get the latest
          features.
        </p>
      </div>
      <div className="flex gap-2">
        <Button
          onClick={handleUpdate}
          variant="secondary"
          size="sm"
          className="flex-1"
        >
          Update Now
        </Button>
        <Button
          onClick={() => setShowUpdatePrompt(false)}
          variant="ghost"
          size="sm"
          className="text-white hover:bg-blue-700 hover:text-white"
        >
          Later
        </Button>
      </div>
    </div>
  )
}
