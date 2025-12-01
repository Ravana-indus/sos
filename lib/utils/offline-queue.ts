/**
 * Offline Queue Manager
 * Handles queuing of donations and requests when offline
 * and syncing them when connection is restored
 */

export interface QueuedDonation {
  id: string
  timestamp: number
  data: {
    gs_division_id?: number
    collection_point_id?: number
    donor_name: string
    donor_contact: string
    donor_organization?: string
    item_type: string
    quantity: number
  }
}

export interface QueuedRequest {
  id: string
  timestamp: number
  data: {
    gs_division_id: number
    display_name: string
    phone?: string
    address: string
    situation_description: string
    items_needed: Record<string, number>
  }
}

const DONATIONS_QUEUE_KEY = 'offline_donations_queue'
const REQUESTS_QUEUE_KEY = 'offline_requests_queue'

/**
 * Add a donation to the offline queue
 */
export function queueDonation(
  data: QueuedDonation['data']
): QueuedDonation | null {
  if (typeof window === 'undefined') return null

  const queuedItem: QueuedDonation = {
    id: `donation_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: Date.now(),
    data,
  }

  try {
    const queue = getDonationsQueue()
    queue.push(queuedItem)
    localStorage.setItem(DONATIONS_QUEUE_KEY, JSON.stringify(queue))
    return queuedItem
  } catch (error) {
    console.error('Failed to queue donation:', error)
    return null
  }
}

/**
 * Add a request to the offline queue
 */
export function queueRequest(data: QueuedRequest['data']): QueuedRequest | null {
  if (typeof window === 'undefined') return null

  const queuedItem: QueuedRequest = {
    id: `request_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: Date.now(),
    data,
  }

  try {
    const queue = getRequestsQueue()
    queue.push(queuedItem)
    localStorage.setItem(REQUESTS_QUEUE_KEY, JSON.stringify(queue))
    return queuedItem
  } catch (error) {
    console.error('Failed to queue request:', error)
    return null
  }
}

/**
 * Get all queued donations
 */
export function getDonationsQueue(): QueuedDonation[] {
  if (typeof window === 'undefined') return []

  try {
    const stored = localStorage.getItem(DONATIONS_QUEUE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch (error) {
    console.error('Failed to get donations queue:', error)
    return []
  }
}

/**
 * Get all queued requests
 */
export function getRequestsQueue(): QueuedRequest[] {
  if (typeof window === 'undefined') return []

  try {
    const stored = localStorage.getItem(REQUESTS_QUEUE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch (error) {
    console.error('Failed to get requests queue:', error)
    return []
  }
}

/**
 * Remove a donation from the queue
 */
export function removeDonationFromQueue(id: string): void {
  if (typeof window === 'undefined') return

  try {
    const queue = getDonationsQueue()
    const filtered = queue.filter((item) => item.id !== id)
    localStorage.setItem(DONATIONS_QUEUE_KEY, JSON.stringify(filtered))
  } catch (error) {
    console.error('Failed to remove donation from queue:', error)
  }
}

/**
 * Remove a request from the queue
 */
export function removeRequestFromQueue(id: string): void {
  if (typeof window === 'undefined') return

  try {
    const queue = getRequestsQueue()
    const filtered = queue.filter((item) => item.id !== id)
    localStorage.setItem(REQUESTS_QUEUE_KEY, JSON.stringify(filtered))
  } catch (error) {
    console.error('Failed to remove request from queue:', error)
  }
}

/**
 * Clear all queued donations
 */
export function clearDonationsQueue(): void {
  if (typeof window === 'undefined') return

  try {
    localStorage.removeItem(DONATIONS_QUEUE_KEY)
  } catch (error) {
    console.error('Failed to clear donations queue:', error)
  }
}

/**
 * Clear all queued requests
 */
export function clearRequestsQueue(): void {
  if (typeof window === 'undefined') return

  try {
    localStorage.removeItem(REQUESTS_QUEUE_KEY)
  } catch (error) {
    console.error('Failed to clear requests queue:', error)
  }
}

/**
 * Get the total number of queued items
 */
export function getQueuedItemsCount(): {
  donations: number
  requests: number
  total: number
} {
  const donations = getDonationsQueue().length
  const requests = getRequestsQueue().length
  return {
    donations,
    requests,
    total: donations + requests,
  }
}

/**
 * Sync queued donations to the server
 */
export async function syncDonations(): Promise<{
  success: number
  failed: number
  errors: Array<{ id: string; error: string }>
}> {
  const queue = getDonationsQueue()
  const results = {
    success: 0,
    failed: 0,
    errors: [] as Array<{ id: string; error: string }>,
  }

  for (const item of queue) {
    try {
      const response = await fetch('/api/donations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(item.data),
      })

      if (response.ok) {
        removeDonationFromQueue(item.id)
        results.success++
      } else {
        const error = await response.text()
        results.failed++
        results.errors.push({ id: item.id, error })
      }
    } catch (error) {
      results.failed++
      results.errors.push({
        id: item.id,
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }

  return results
}

/**
 * Sync queued requests to the server
 */
export async function syncRequests(): Promise<{
  success: number
  failed: number
  errors: Array<{ id: string; error: string }>
}> {
  const queue = getRequestsQueue()
  const results = {
    success: 0,
    failed: 0,
    errors: [] as Array<{ id: string; error: string }>,
  }

  for (const item of queue) {
    try {
      const response = await fetch('/api/requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(item.data),
      })

      if (response.ok) {
        removeRequestFromQueue(item.id)
        results.success++
      } else {
        const error = await response.text()
        results.failed++
        results.errors.push({ id: item.id, error })
      }
    } catch (error) {
      results.failed++
      results.errors.push({
        id: item.id,
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }

  return results
}

/**
 * Sync all queued items
 */
export async function syncAllQueued(): Promise<{
  donations: Awaited<ReturnType<typeof syncDonations>>
  requests: Awaited<ReturnType<typeof syncRequests>>
}> {
  const [donations, requests] = await Promise.all([
    syncDonations(),
    syncRequests(),
  ])

  return { donations, requests }
}
