import { createClient } from '@/lib/supabase/server'
import type { Donation, DonationFilters, PaginatedResponse, PaginationParams } from '@/lib/types/database'

/**
 * Get donations with optional filtering and pagination
 */
export async function getDonations(
  filters?: DonationFilters,
  pagination?: PaginationParams
): Promise<PaginatedResponse<Donation>> {
  const supabase = await createClient()
  
  let query = supabase
    .from('donations')
    .select('*, gs_division:gs_divisions(*, ds_division:ds_divisions(*, district:districts(*))), collection_point:collection_points(*)', { count: 'exact' })
  
  // Apply filters
  if (filters?.gs_division_id) {
    query = query.eq('gs_division_id', filters.gs_division_id)
  }
  if (filters?.collection_point_id) {
    query = query.eq('collection_point_id', filters.collection_point_id)
  }
  if (filters?.status) {
    query = query.eq('status', filters.status)
  }
  if (filters?.item_type) {
    query = query.ilike('item_type', `%${filters.item_type}%`)
  }
  
  // Apply district filter through joins
  if (filters?.district_id) {
    query = query.eq('gs_division.ds_division.district_id', filters.district_id)
  }
  
  // Apply pagination
  const page = pagination?.page || 1
  const pageSize = pagination?.pageSize || 50
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1
  
  query = query.range(from, to).order('created_at', { ascending: false })
  
  const { data, error, count } = await query
  
  if (error) {
    console.error('Error fetching donations:', error)
    throw error
  }
  
  return {
    data: data || [],
    count: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  }
}

/**
 * Get a single donation by ID
 */
export async function getDonationById(id: number): Promise<Donation | null> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('donations')
    .select('*, gs_division:gs_divisions(*, ds_division:ds_divisions(*, district:districts(*))), collection_point:collection_points(*)')
    .eq('id', id)
    .single()
  
  if (error) {
    console.error('Error fetching donation:', error)
    return null
  }
  
  return data
}

/**
 * Create a new donation (public - no auth required)
 */
export async function createDonation(
  donation: Omit<Donation, 'id' | 'created_at' | 'updated_at' | 'status' | 'verified_by' | 'delivery_proof_url'>
): Promise<Donation> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('donations')
    .insert({
      ...donation,
      status: 'pledged',
    })
    .select('*, gs_division:gs_divisions(*, ds_division:ds_divisions(*, district:districts(*))), collection_point:collection_points(*)')
    .single()
  
  if (error) {
    console.error('Error creating donation:', error)
    throw error
  }
  
  return data
}

/**
 * Update a donation (requires authentication for verification)
 */
export async function updateDonation(
  id: number,
  updates: Partial<Omit<Donation, 'id' | 'created_at'>>
): Promise<Donation> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('donations')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('*, gs_division:gs_divisions(*, ds_division:ds_divisions(*, district:districts(*))), collection_point:collection_points(*)')
    .single()
  
  if (error) {
    console.error('Error updating donation:', error)
    throw error
  }
  
  return data
}

/**
 * Verify a donation (approve or reject)
 */
export async function verifyDonation(
  id: number,
  status: 'approved' | 'rejected',
  verifiedBy: string
): Promise<Donation> {
  return updateDonation(id, { status, verified_by: verifiedBy })
}

/**
 * Update delivery proof for a donation
 */
export async function updateDeliveryProof(
  id: number,
  deliveryProofUrl: string
): Promise<Donation> {
  return updateDonation(id, {
    delivery_proof_url: deliveryProofUrl,
    status: 'delivered',
  })
}

/**
 * Get aggregate statistics for donations
 */
export async function getDonationsStats(filters?: DonationFilters) {
  const supabase = await createClient()
  
  let query = supabase
    .from('donations')
    .select('status, quantity')
  
  // Apply filters
  if (filters?.gs_division_id) {
    query = query.eq('gs_division_id', filters.gs_division_id)
  }
  if (filters?.collection_point_id) {
    query = query.eq('collection_point_id', filters.collection_point_id)
  }
  if (filters?.status) {
    query = query.eq('status', filters.status)
  }
  
  const { data, error } = await query
  
  if (error) {
    console.error('Error fetching donations stats:', error)
    throw error
  }
  
  // Calculate statistics
  const stats = {
    total: data?.length || 0,
    pledged: data?.filter(d => d.status === 'pledged').length || 0,
    approved: data?.filter(d => d.status === 'approved').length || 0,
    delivered: data?.filter(d => d.status === 'delivered').length || 0,
    rejected: data?.filter(d => d.status === 'rejected').length || 0,
    total_quantity: data?.reduce((sum, d) => sum + d.quantity, 0) || 0,
  }
  
  return stats
}
