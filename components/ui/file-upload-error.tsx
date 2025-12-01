/**
 * File upload error display component
 */

'use client'

import { FileX, AlertCircle } from 'lucide-react'
import { Button } from './button'
import { cn } from '@/lib/utils'
import { AppError, ErrorType } from '@/lib/utils/error-handling'

interface FileUploadErrorProps {
  error: Error | AppError
  onRetry?: () => void
  onCancel?: () => void
  className?: string
}

/**
 * File upload error display
 */
export function FileUploadError({
  error,
  onRetry,
  onCancel,
  className,
}: FileUploadErrorProps) {
  const isAppError = error instanceof AppError
  const errorType = isAppError ? error.type : ErrorType.UNKNOWN
  
  // Get user-friendly message
  const getMessage = () => {
    if (errorType === ErrorType.FILE_UPLOAD) {
      return error.message
    }
    
    if (errorType === ErrorType.NETWORK) {
      return 'Network error during upload. Please check your connection and try again.'
    }
    
    return 'Upload failed. Please try again.'
  }
  
  return (
    <div
      className={cn(
        'rounded-lg border border-destructive/50 bg-destructive/10 p-4',
        className
      )}
    >
      <div className="flex items-start gap-3">
        <FileX className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
        
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium text-destructive mb-1">
            Upload Failed
          </h4>
          <p className="text-sm text-destructive/90">
            {getMessage()}
          </p>
          
          {isAppError && error.details ? (
            <details className="mt-2">
              <summary className="text-xs cursor-pointer text-destructive/70 hover:text-destructive">
                Show details
              </summary>
              <pre className="mt-1 text-xs text-destructive/70 overflow-auto">
                {JSON.stringify(error.details, null, 2)}
              </pre>
            </details>
          ) : null}
        </div>
      </div>
      
      {(onRetry || onCancel) && (
        <div className="flex gap-2 mt-3">
          {onRetry && (
            <Button onClick={onRetry} variant="outline" size="sm">
              Try again
            </Button>
          )}
          {onCancel && (
            <Button onClick={onCancel} variant="ghost" size="sm">
              Cancel
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

/**
 * Inline file validation error
 */
export function FileValidationError({
  message,
  className,
}: {
  message: string
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex items-start gap-2 text-sm text-destructive',
        className
      )}
    >
      <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
      <span>{message}</span>
    </div>
  )
}
