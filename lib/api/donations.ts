import type { DonationFormData } from '@/components/donation-form'
import type { Donation } from '@/lib/types/database'

interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
  details?: unknown
}

/**
 * Submit a donation (client-side)
 */
export async function submitDonation(data: DonationFormData): Promise<Donation> {
  const response = await fetch('/api/donations', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  const result: ApiResponse<Donation> = await response.json()

  if (!response.ok || !result.success) {
    throw new Error(result.error || result.message || 'Failed to submit donation')
  }

  if (!result.data) {
    throw new Error('No data returned from server')
  }

  return result.data
}

/**
 * Upload delivery proof for a donation
 */
export async function uploadDeliveryProof(
  donationId: number,
  file: File
): Promise<{ url: string }> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('donation_id', donationId.toString())

  const response = await fetch('/api/delivery-proof', {
    method: 'POST',
    body: formData,
  })

  const result: ApiResponse<{ url: string }> = await response.json()

  if (!response.ok || !result.success) {
    throw new Error(result.error || result.message || 'Failed to upload delivery proof')
  }

  if (!result.data) {
    throw new Error('No data returned from server')
  }

  return result.data
}

/**
 * Approve a donation (coordinator only)
 */
export async function approveDonation(donationId: number): Promise<Donation> {
  const response = await fetch(`/api/coordinator/donations/${donationId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status: 'approved' }),
  })

  const result: ApiResponse<Donation> = await response.json()

  if (!response.ok || !result.success) {
    throw new Error(result.error || result.message || 'Failed to approve donation')
  }

  if (!result.data) {
    throw new Error('No data returned from server')
  }

  return result.data
}

/**
 * Reject a donation (coordinator only)
 */
export async function rejectDonation(
  donationId: number,
  rejectionReason: string
): Promise<Donation> {
  const response = await fetch(`/api/coordinator/donations/${donationId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status: 'rejected', rejection_reason: rejectionReason }),
  })

  const result: ApiResponse<Donation> = await response.json()

  if (!response.ok || !result.success) {
    throw new Error(result.error || result.message || 'Failed to reject donation')
  }

  if (!result.data) {
    throw new Error('No data returned from server')
  }

  return result.data
}
