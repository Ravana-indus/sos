/**
 * Validation error display components
 * Shows field-level and form-level validation errors
 */

import { AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Field-level error message
 */
export function FieldError({
  message,
  className,
}: {
  message?: string
  className?: string
}) {
  if (!message) return null
  
  return (
    <p className={cn('mt-1 text-sm text-destructive flex items-center gap-1', className)}>
      <AlertCircle className="h-3 w-3" />
      <span>{message}</span>
    </p>
  )
}

/**
 * Form-level error message
 */
export function FormError({
  message,
  className,
}: {
  message?: string
  className?: string
}) {
  if (!message) return null
  
  return (
    <div
      className={cn(
        'rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive',
        className
      )}
      role="alert"
    >
      <div className="flex items-start gap-2">
        <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
        <p>{message}</p>
      </div>
    </div>
  )
}

/**
 * Multiple validation errors display
 */
export function ValidationErrors({
  errors,
  className,
}: {
  errors: Record<string, string>
  className?: string
}) {
  const errorEntries = Object.entries(errors)
  
  if (errorEntries.length === 0) return null
  
  return (
    <div
      className={cn(
        'rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive',
        className
      )}
      role="alert"
    >
      <div className="flex items-start gap-2">
        <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
        <div className="flex-1">
          <p className="font-medium mb-1">Please fix the following errors:</p>
          <ul className="list-disc list-inside space-y-1">
            {errorEntries.map(([field, message]) => (
              <li key={field}>
                <span className="font-medium">{formatFieldName(field)}:</span> {message}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

/**
 * Format field name for display
 */
function formatFieldName(field: string): string {
  return field
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

/**
 * Inline validation indicator
 */
export function ValidationIndicator({
  isValid,
  message,
}: {
  isValid: boolean
  message?: string
}) {
  if (isValid) return null
  
  return (
    <div className="flex items-center gap-1 text-xs text-destructive mt-1">
      <AlertCircle className="h-3 w-3" />
      {message && <span>{message}</span>}
    </div>
  )
}
