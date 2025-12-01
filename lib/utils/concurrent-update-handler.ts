/**
 * Concurrent update handling with optimistic locking
 * Prevents data conflicts when multiple users update the same record
 */

import { AppError, ErrorType } from './error-handling'

/**
 * Version-aware record interface
 */
export interface VersionedRecord {
  id: number
  updated_at: string
  [key: string]: any
}

/**
 * Update with version check
 */
export async function updateWithVersionCheck<T extends VersionedRecord>(
  getCurrentVersion: () => Promise<T | null>,
  performUpdate: (currentVersion: T) => Promise<T>,
  expectedVersion: string
): Promise<T> {
  // Get current version from database
  const current = await getCurrentVersion()
  
  if (!current) {
    throw new AppError(
      'Record not found',
      ErrorType.NOT_FOUND,
      404
    )
  }
  
  // Check if version matches
  if (current.updated_at !== expectedVersion) {
    throw new AppError(
      'This record has been modified by another user. Please refresh and try again.',
      ErrorType.DATABASE,
      409,
      {
        expectedVersion,
        currentVersion: current.updated_at,
      }
    )
  }
  
  // Perform update
  return performUpdate(current)
}

/**
 * Retry update on conflict
 */
export async function retryUpdateOnConflict<T>(
  updateFn: () => Promise<T>,
  options: {
    maxRetries?: number
    onConflict?: (attempt: number) => void
  } = {}
): Promise<T> {
  const { maxRetries = 3, onConflict } = options
  
  let lastError: unknown
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await updateFn()
    } catch (error) {
      lastError = error
      
      // Only retry on conflict errors
      if (error instanceof AppError && error.statusCode === 409) {
        onConflict?.(attempt)
        
        if (attempt < maxRetries) {
          // Wait before retrying (exponential backoff)
          await new Promise(resolve => 
            setTimeout(resolve, Math.pow(2, attempt) * 100)
          )
          continue
        }
      }
      
      // Don't retry other errors
      throw error
    }
  }
  
  throw lastError
}

/**
 * Batch update with conflict detection
 */
export async function batchUpdateWithConflictDetection<T extends VersionedRecord>(
  records: Array<{ id: number; expectedVersion: string; updates: Partial<T> }>,
  updateFn: (id: number, updates: Partial<T>, expectedVersion: string) => Promise<T>
): Promise<{
  successful: T[]
  failed: Array<{ id: number; error: string }>
}> {
  const successful: T[] = []
  const failed: Array<{ id: number; error: string }> = []
  
  await Promise.allSettled(
    records.map(async ({ id, expectedVersion, updates }) => {
      try {
        const result = await updateFn(id, updates, expectedVersion)
        successful.push(result)
      } catch (error) {
        failed.push({
          id,
          error: error instanceof Error ? error.message : 'Update failed',
        })
      }
    })
  )
  
  return { successful, failed }
}

/**
 * Lock record for update
 */
export class RecordLock {
  private locks = new Map<string, Promise<void>>()
  
  /**
   * Acquire lock for record
   */
  async acquire(key: string, timeout = 5000): Promise<() => void> {
    // Wait for existing lock
    const existingLock = this.locks.get(key)
    if (existingLock) {
      await Promise.race([
        existingLock,
        new Promise((_, reject) =>
          setTimeout(() => reject(new AppError(
            'Lock timeout',
            ErrorType.DATABASE,
            408
          )), timeout)
        ),
      ])
    }
    
    // Create new lock
    let releaseLock: () => void
    const lockPromise = new Promise<void>((resolve) => {
      releaseLock = resolve
    })
    
    this.locks.set(key, lockPromise)
    
    // Return release function
    return () => {
      releaseLock!()
      this.locks.delete(key)
    }
  }
  
  /**
   * Execute function with lock
   */
  async withLock<T>(
    key: string,
    fn: () => Promise<T>,
    timeout?: number
  ): Promise<T> {
    const release = await this.acquire(key, timeout)
    
    try {
      return await fn()
    } finally {
      release()
    }
  }
}

/**
 * Global record lock instance
 */
export const recordLock = new RecordLock()

/**
 * Validate update permissions
 */
export function validateUpdatePermissions(
  userId: string,
  recordOwnerId: string | null,
  allowedRoles: string[],
  userRole: string
): void {
  // Check role permission
  if (!allowedRoles.includes(userRole)) {
    throw new AppError(
      'You do not have permission to perform this action',
      ErrorType.AUTHORIZATION,
      403
    )
  }
  
  // Check ownership if record has owner
  if (recordOwnerId && recordOwnerId !== userId && userRole !== 'super_admin') {
    throw new AppError(
      'You can only update your own records',
      ErrorType.AUTHORIZATION,
      403
    )
  }
}
