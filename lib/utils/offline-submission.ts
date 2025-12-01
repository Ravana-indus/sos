/**
 * Offline submission utilities
 * Handles submission of donations and requests with offline support
 */

import { queueDonation, queueRequest } from './offline-queue'

export interface DonationData {
  gs_division_id?: number
  collection_point_id?: number
  donor_name: string
  donor_contact: string
  donor_organization?: string
  item_type: string
  quantity: number
}

export interface RequestData {
  gs_division_id: number
  display_name: string
  phone?: string
  address: string
  situation_description: string
  items_needed: Record<string, number>
}

/**
 * Submit a donation with offline support
 * If online, submits immediately. If offline, queues for later sync.
 */
export async function submitDonation(
  data: DonationData
): Promise<{ success: boolean; queued: boolean; error?: string }> {
  // Check if online
  if (!navigator.onLine) {
    // Queue for later
    const queued = queueDonation(data)
    if (queued) {
      return { success: true, queued: true }
    } else {
      return {
        success: false,
        queued: false,
        error: 'Failed to queue donation',
      }
    }
  }

  // Try to submit online
  try {
    const response = await fetch('/api/donations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const error = await response.text()
      return { success: false, queued: false, error }
    }

    return { success: true, queued: false }
  } catch (error) {
    // Network error - queue for later
    const queued = queueDonation(data)
    if (queued) {
      return { success: true, queued: true }
    } else {
      return {
        success: false,
        queued: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }
}

/**
 * Submit a request with offline support
 * If online, submits immediately. If offline, queues for later sync.
 */
export async function submitRequest(
  data: RequestData
): Promise<{
  success: boolean
  queued: boolean
  trackingCode?: string
  error?: string
}> {
  // Check if online
  if (!navigator.onLine) {
    // Queue for later
    const queued = queueRequest(data)
    if (queued) {
      return {
        success: true,
        queued: true,
        trackingCode: 'PENDING-SYNC',
      }
    } else {
      return {
        success: false,
        queued: false,
        error: 'Failed to queue request',
      }
    }
  }

  // Try to submit online
  try {
    const response = await fetch('/api/requests', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const error = await response.text()
      return { success: false, queued: false, error }
    }

    const result = await response.json()
    return {
      success: true,
      queued: false,
      trackingCode: result.tracking_code,
    }
  } catch (error) {
    // Network error - queue for later
    const queued = queueRequest(data)
    if (queued) {
      return {
        success: true,
        queued: true,
        trackingCode: 'PENDING-SYNC',
      }
    } else {
      return {
        success: false,
        queued: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }
}
