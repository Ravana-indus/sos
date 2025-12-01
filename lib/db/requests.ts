import { createClient } from '@/lib/supabase/server'
import type { Request, RequestFilters, PaginatedResponse, PaginationParams } from '@/lib/types/database'

/**
 * Generate a unique tracking code for requests
 */
function generateTrackingCode(): string {
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).substring(2, 8).toUpperCase()
  return `REQ-${timestamp}-${random}`
}

/**
 * Get requests with optional filtering and pagination
 */
export async function getRequests(
  filters?: RequestFilters,
  pagination?: PaginationParams
): Promise<PaginatedResponse<Request>> {
  const supabase = await createClient()
  
  let query = supabase
    .from('requests')
    .select('*, gs_division:gs_divisions(*, ds_division:ds_divisions(*, district:districts(*)))', { count: 'exact' })
  
  // Apply filters
  if (filters?.gs_division_id) {
    query = query.eq('gs_division_id', filters.gs_division_id)
  }
  if (filters?.status) {
    query = query.eq('status', filters.status)
  }
  if (filters?.assigned_to) {
    query = query.eq('assigned_to', filters.assigned_to)
  }
  
  // Apply district filter through joins
  if (filters?.district_id) {
    query = query.eq('gs_division.ds_division.district_id', filters.district_id)
  }
  
  // Apply DS division filter through joins
  if (filters?.ds_division_id) {
    query = query.eq('gs_division.ds_division_id', filters.ds_division_id)
  }
  
  // Apply pagination
  const page = pagination?.page || 1
  const pageSize = pagination?.pageSize || 50
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1
  
  query = query.range(from, to).order('created_at', { ascending: false })
  
  const { data, error, count } = await query
  
  if (error) {
    console.error('Error fetching requests:', error)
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
 * Get a single request by ID
 */
export async function getRequestById(id: number): Promise<Request | null> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('requests')
    .select('*, gs_division:gs_divisions(*, ds_division:ds_divisions(*, district:districts(*)))')
    .eq('id', id)
    .single()
  
  if (error) {
    console.error('Error fetching request:', error)
    return null
  }
  
  return data
}

/**
 * Get a request by tracking code
 */
export async function getRequestByTrackingCode(trackingCode: string): Promise<Request | null> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('requests')
    .select('*, gs_division:gs_divisions(*, ds_division:ds_divisions(*, district:districts(*)))')
    .eq('tracking_code', trackingCode)
    .single()
  
  if (error) {
    console.error('Error fetching request:', error)
    return null
  }
  
  return data
}

/**
 * Create a new request (public - no auth required)
 */
export async function createRequest(
  request: Omit<Request, 'id' | 'created_at' | 'updated_at' | 'tracking_code' | 'status' | 'assigned_to' | 'closure_reason'>
): Promise<Request> {
  const supabase = await createClient()
  
  // Generate unique tracking code
  const trackingCode = generateTrackingCode()
  
  const { data, error } = await supabase
    .from('requests')
    .insert({
      ...request,
      tracking_code: trackingCode,
      status: 'pending',
    })
    .select('*, gs_division:gs_divisions(*, ds_division:ds_divisions(*, district:districts(*)))')
    .single()
  
  if (error) {
    console.error('Error creating request:', error)
    throw error
  }
  
  return data
}

/**
 * Update a request (requires authentication)
 */
export async function updateRequest(
  id: number,
  updates: Partial<Omit<Request, 'id' | 'created_at' | 'tracking_code'>>
): Promise<Request> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('requests')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('*, gs_division:gs_divisions(*, ds_division:ds_divisions(*, district:districts(*)))')
    .single()
  
  if (error) {
    console.error('Error updating request:', error)
    throw error
  }
  
  return data
}

/**
 * Update request status
 */
export async function updateRequestStatus(
  id: number,
  status: Request['status']
): Promise<Request> {
  return updateRequest(id, { status })
}

/**
 * Close a request with a reason
 */
export async function closeRequest(
  id: number,
  closureReason: string
): Promise<Request> {
  if (!closureReason || closureReason.trim() === '') {
    throw new Error('Closure reason is required')
  }
  
  return updateRequest(id, {
    status: 'closed',
    closure_reason: closureReason,
  })
}

/**
 * Assign a request to a coordinator
 */
export async function assignRequest(
  id: number,
  coordinatorId: string
): Promise<Request> {
  return updateRequest(id, { assigned_to: coordinatorId })
}

/**
 * Get aggregate statistics for requests
 */
export async function getRequestsStats(filters?: RequestFilters) {
  const supabase = await createClient()
  
  let query = supabase
    .from('requests')
    .select('status')
  
  // Apply filters
  if (filters?.gs_division_id) {
    query = query.eq('gs_division_id', filters.gs_division_id)
  }
  if (filters?.status) {
    query = query.eq('status', filters.status)
  }
  if (filters?.assigned_to) {
    query = query.eq('assigned_to', filters.assigned_to)
  }
  
  const { data, error } = await query
  
  if (error) {
    console.error('Error fetching requests stats:', error)
    throw error
  }
  
  // Calculate statistics
  const stats = {
    total: data?.length || 0,
    pending: data?.filter(r => r.status === 'pending').length || 0,
    in_progress: data?.filter(r => r.status === 'in-progress').length || 0,
    fulfilled: data?.filter(r => r.status === 'fulfilled').length || 0,
    closed: data?.filter(r => r.status === 'closed').length || 0,
  }
  
  return stats
}
