/**
 * Error handling utilities for the flood relief platform
 * Provides consistent error handling across client and server
 */

import { ZodError } from 'zod'

/**
 * Standard error response format
 */
export interface ErrorResponse {
  success: false
  error: string
  message?: string
  details?: unknown
  code?: string
}

/**
 * Error types for categorization
 */
export enum ErrorType {
  VALIDATION = 'VALIDATION_ERROR',
  AUTHENTICATION = 'AUTHENTICATION_ERROR',
  AUTHORIZATION = 'AUTHORIZATION_ERROR',
  NOT_FOUND = 'NOT_FOUND',
  NETWORK = 'NETWORK_ERROR',
  DATABASE = 'DATABASE_ERROR',
  FILE_UPLOAD = 'FILE_UPLOAD_ERROR',
  REALTIME = 'REALTIME_ERROR',
  RATE_LIMIT = 'RATE_LIMIT_ERROR',
  UNKNOWN = 'UNKNOWN_ERROR',
}

/**
 * Custom error class with type information
 */
export class AppError extends Error {
  constructor(
    message: string,
    public type: ErrorType = ErrorType.UNKNOWN,
    public statusCode: number = 500,
    public details?: unknown
  ) {
    super(message)
    this.name = 'AppError'
  }
}

/**
 * Parse Zod validation errors into user-friendly format
 */
export function parseZodError(error: ZodError): {
  message: string
  fields: Record<string, string>
} {
  const fields: Record<string, string> = {}
  
  error.issues.forEach((issue) => {
    const path = issue.path.join('.')
    fields[path] = issue.message
  })
  
  return {
    message: 'Validation failed',
    fields,
  }
}

/**
 * Format error for API response
 */
export function formatErrorResponse(error: unknown): ErrorResponse {
  // Zod validation errors
  if (error instanceof ZodError) {
    const parsed = parseZodError(error)
    return {
      success: false,
      error: ErrorType.VALIDATION,
      message: parsed.message,
      details: parsed.fields,
    }
  }
  
  // Custom app errors
  if (error instanceof AppError) {
    return {
      success: false,
      error: error.type,
      message: error.message,
      details: error.details,
      code: error.type,
    }
  }
  
  // Standard errors
  if (error instanceof Error) {
    return {
      success: false,
      error: ErrorType.UNKNOWN,
      message: error.message,
    }
  }
  
  // Unknown errors
  return {
    success: false,
    error: ErrorType.UNKNOWN,
    message: 'An unexpected error occurred',
  }
}

/**
 * Get HTTP status code for error
 */
export function getErrorStatusCode(error: unknown): number {
  if (error instanceof AppError) {
    return error.statusCode
  }
  
  if (error instanceof ZodError) {
    return 400
  }
  
  return 500
}

/**
 * Check if error is a network error
 */
export function isNetworkError(error: unknown): boolean {
  if (error instanceof AppError) {
    return error.type === ErrorType.NETWORK
  }
  
  if (error instanceof Error) {
    return (
      error.message.includes('fetch') ||
      error.message.includes('network') ||
      error.message.includes('Failed to fetch') ||
      error.name === 'NetworkError'
    )
  }
  
  return false
}

/**
 * Get user-friendly error message
 */
export function getUserFriendlyMessage(error: unknown): string {
  if (error instanceof AppError) {
    return error.message
  }
  
  if (error instanceof ZodError) {
    return 'Please check your input and try again'
  }
  
  if (isNetworkError(error)) {
    return 'Network connection issue. Please check your internet connection and try again.'
  }
  
  if (error instanceof Error) {
    // Don't expose internal error messages to users
    if (error.message.includes('database') || error.message.includes('SQL')) {
      return 'A system error occurred. Please try again later.'
    }
    return error.message
  }
  
  return 'An unexpected error occurred. Please try again.'
}

/**
 * Log error with context
 */
export function logError(
  error: unknown,
  context?: {
    component?: string
    action?: string
    userId?: string
    metadata?: Record<string, unknown>
  }
) {
  const errorInfo = {
    timestamp: new Date().toISOString(),
    error: error instanceof Error ? {
      name: error.name,
      message: error.message,
      stack: error.stack,
    } : error,
    context,
  }
  
  // In production, this would send to error tracking service (e.g., Sentry)
  console.error('Application Error:', errorInfo)
  
  // TODO: Send to error tracking service
  // if (process.env.NODE_ENV === 'production') {
  //   sendToErrorTracking(errorInfo)
  // }
}

/**
 * Retry function with exponential backoff
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options: {
    maxRetries?: number
    initialDelay?: number
    maxDelay?: number
    backoffMultiplier?: number
  } = {}
): Promise<T> {
  const {
    maxRetries = 3,
    initialDelay = 1000,
    maxDelay = 10000,
    backoffMultiplier = 2,
  } = options
  
  let lastError: unknown
  let delay = initialDelay
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error
      
      // Don't retry on validation or authentication errors
      if (error instanceof ZodError || 
          (error instanceof AppError && 
           (error.type === ErrorType.VALIDATION || 
            error.type === ErrorType.AUTHENTICATION))) {
        throw error
      }
      
      // Last attempt, throw error
      if (attempt === maxRetries) {
        throw error
      }
      
      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay))
      
      // Increase delay for next attempt
      delay = Math.min(delay * backoffMultiplier, maxDelay)
    }
  }
  
  throw lastError
}

/**
 * Wrap async function with error handling
 */
export function withErrorHandling<T extends (...args: any[]) => Promise<any>>(
  fn: T,
  context?: { component?: string; action?: string }
): T {
  return (async (...args: Parameters<T>) => {
    try {
      return await fn(...args)
    } catch (error) {
      logError(error, context)
      throw error
    }
  }) as T
}
