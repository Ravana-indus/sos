/**
 * Network error display component
 * Shows user-friendly network error messages with retry options
 */

'use client'

import { WifiOff, RefreshCw } from 'lucide-react'
import { Button } from './button'
import { cn } from '@/lib/utils'

interface NetworkErrorProps {
  message?: string
  onRetry?: () => void
  className?: string
  showOfflineIndicator?: boolean
}

/**
 * Network error display
 */
export function NetworkError({
  message = 'Network connection issue. Please check your internet connection.',
  onRetry,
  className,
  showOfflineIndicator = true,
}: NetworkErrorProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-6 text-center',
        className
      )}
    >
      <div className="rounded-full bg-muted p-4 mb-4">
        <WifiOff className="h-8 w-8 text-muted-foreground" />
      </div>
      
      <h3 className="text-lg font-semibold mb-2">Connection Issue</h3>
      
      <p className="text-sm text-muted-foreground mb-4 max-w-md">
        {message}
      </p>
      
      {showOfflineIndicator && !navigator.onLine && (
        <div className="mb-4 px-3 py-1 rounded-full bg-destructive/10 text-destructive text-xs font-medium">
          You are offline
        </div>
      )}
      
      {onRetry && (
        <Button onClick={onRetry} variant="outline">
          <RefreshCw className="mr-2 h-4 w-4" />
          Try again
        </Button>
      )}
    </div>
  )
}

/**
 * Inline network error
 */
export function InlineNetworkError({
  message = 'Connection issue',
  onRetry,
  className,
}: {
  message?: string
  onRetry?: () => void
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-2 rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm',
        className
      )}
    >
      <div className="flex items-center gap-2">
        <WifiOff className="h-4 w-4 text-destructive flex-shrink-0" />
        <span className="text-destructive">{message}</span>
      </div>
      
      {onRetry && (
        <Button onClick={onRetry} variant="ghost" size="sm">
          <RefreshCw className="h-3 w-3" />
        </Button>
      )}
    </div>
  )
}

/**
 * Network status banner
 */
export function NetworkStatusBanner({
  isOnline,
  className,
}: {
  isOnline: boolean
  className?: string
}) {
  if (isOnline) return null
  
  return (
    <div
      className={cn(
        'fixed top-0 left-0 right-0 z-50 bg-destructive text-destructive-foreground px-4 py-2 text-center text-sm font-medium',
        className
      )}
      role="alert"
    >
      <div className="flex items-center justify-center gap-2">
        <WifiOff className="h-4 w-4" />
        <span>You are offline. Some features may not be available.</span>
      </div>
    </div>
  )
}
