/**
 * Network error handling utilities
 * Handles fetch errors, retries, and offline scenarios
 */

import { AppError, ErrorType, retryWithBackoff } from './error-handling'

/**
 * Enhanced fetch with error handling and retry logic
 */
export async function fetchWithErrorHandling<T = unknown>(
  url: string,
  options?: RequestInit & {
    retries?: number
    timeout?: number
  }
): Promise<T> {
  const { retries = 3, timeout = 30000, ...fetchOptions } = options || {}
  
  // Create abort controller for timeout
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeout)
  
  try {
    const response = await retryWithBackoff(
      async () => {
        const res = await fetch(url, {
          ...fetchOptions,
          signal: controller.signal,
        })
        
        if (!res.ok) {
          // Handle HTTP errors
          const errorData = await res.json().catch(() => ({}))
          
          if (res.status === 401) {
            throw new AppError(
              errorData.message || 'Authentication required',
              ErrorType.AUTHENTICATION,
              401
            )
          }
          
          if (res.status === 403) {
            throw new AppError(
              errorData.message || 'Access denied',
              ErrorType.AUTHORIZATION,
              403
            )
          }
          
          if (res.status === 404) {
            throw new AppError(
              errorData.message || 'Resource not found',
              ErrorType.NOT_FOUND,
              404
            )
          }
          
          if (res.status === 429) {
            throw new AppError(
              errorData.message || 'Too many requests. Please try again later.',
              ErrorType.RATE_LIMIT,
              429
            )
          }
          
          if (res.status >= 500) {
            throw new AppError(
              errorData.message || 'Server error. Please try again.',
              ErrorType.UNKNOWN,
              res.status
            )
          }
          
          throw new AppError(
            errorData.message || `Request failed with status ${res.status}`,
            ErrorType.UNKNOWN,
            res.status
          )
        }
        
        return res
      },
      { maxRetries: retries }
    )
    
    clearTimeout(timeoutId)
    
    // Parse JSON response
    const data = await response.json()
    return data as T
  } catch (error) {
    clearTimeout(timeoutId)
    
    // Handle abort/timeout
    if (error instanceof Error && error.name === 'AbortError') {
      throw new AppError(
        'Request timeout. Please check your connection and try again.',
        ErrorType.NETWORK,
        408
      )
    }
    
    // Handle network errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new AppError(
        'Network error. Please check your internet connection.',
        ErrorType.NETWORK,
        0
      )
    }
    
    // Re-throw other errors
    throw error
  }
}

/**
 * Check if user is online
 */
export function isOnline(): boolean {
  return typeof navigator !== 'undefined' ? navigator.onLine : true
}

/**
 * Wait for online connection
 */
export function waitForOnline(timeout = 30000): Promise<void> {
  return new Promise((resolve, reject) => {
    if (isOnline()) {
      resolve()
      return
    }
    
    const timeoutId = setTimeout(() => {
      window.removeEventListener('online', onlineHandler)
      reject(new AppError(
        'Connection timeout. Please check your internet connection.',
        ErrorType.NETWORK,
        0
      ))
    }, timeout)
    
    const onlineHandler = () => {
      clearTimeout(timeoutId)
      window.removeEventListener('online', onlineHandler)
      resolve()
    }
    
    window.addEventListener('online', onlineHandler)
  })
}

/**
 * Execute function when online, queue if offline
 */
export async function executeWhenOnline<T>(
  fn: () => Promise<T>,
  options: {
    waitForConnection?: boolean
    timeout?: number
  } = {}
): Promise<T> {
  const { waitForConnection = true, timeout = 30000 } = options
  
  if (!isOnline() && waitForConnection) {
    await waitForOnline(timeout)
  }
  
  if (!isOnline()) {
    throw new AppError(
      'No internet connection. Please check your connection and try again.',
      ErrorType.NETWORK,
      0
    )
  }
  
  return fn()
}
