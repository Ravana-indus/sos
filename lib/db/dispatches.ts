import { createClient } from '@/lib/supabase/server'
import type { Dispatch, DispatchFilters, PaginatedResponse, PaginationParams } from '@/lib/types/database'
import { adjustCollectionPointStock } from './collection-points'

/**
 * Get dispatches with optional filtering and pagination
 */
export async function getDispatches(
  filters?: DispatchFilters,
  pagination?: PaginationParams
): Promise<PaginatedResponse<Dispatch>> {
  const supabase = await createClient()
  
  let query = supabase
    .from('dispatches')
    .select('*, collection_point:collection_points(*), gs_division:gs_divisions(*, ds_division:ds_divisions(*, district:districts(*)))', { count: 'exact' })
  
  // Apply filters
  if (filters?.collection_point_id) {
    query = query.eq('collection_point_id', filters.collection_point_id)
  }
  if (filters?.gs_division_id) {
    query = query.eq('gs_division_id', filters.gs_division_id)
  }
  if (filters?.status) {
    query = query.eq('status', filters.status)
  }
  
  // Apply pagination
  const page = pagination?.page || 1
  const pageSize = pagination?.pageSize || 50
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1
  
  query = query.range(from, to).order('created_at', { ascending: false })
  
  const { data, error, count } = await query
  
  if (error) {
    console.error('Error fetching dispatches:', error)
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
 * Get a single dispatch by ID
 */
export async function getDispatchById(id: number): Promise<Dispatch | null> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('dispatches')
    .select('*, collection_point:collection_points(*), gs_division:gs_divisions(*, ds_division:ds_divisions(*, district:districts(*)))')
    .eq('id', id)
    .single()
  
  if (error) {
    console.error('Error fetching dispatch:', error)
    return null
  }
  
  return data
}

/**
 * Create a new dispatch (requires authentication)
 * This will also reduce the collection point stock
 */
export async function createDispatch(
  dispatch: Omit<Dispatch, 'id' | 'created_at' | 'status' | 'delivered_by' | 'delivered_at'>
): Promise<Dispatch> {
  const supabase = await createClient()
  
  // First, reduce the stock at the collection point
  try {
    await adjustCollectionPointStock(
      dispatch.collection_point_id,
      dispatch.item_type,
      -dispatch.quantity
    )
  } catch (error) {
    console.error('Error adjusting stock:', error)
    throw new Error('Insufficient stock at collection point')
  }
  
  // Create the dispatch with initial status "in-transit"
  const { data, error } = await supabase
    .from('dispatches')
    .insert({
      ...dispatch,
      status: 'in-transit',
    })
    .select('*, collection_point:collection_points(*), gs_division:gs_divisions(*, ds_division:ds_divisions(*, district:districts(*)))')
    .single()
  
  if (error) {
    console.error('Error creating dispatch:', error)
    // Rollback stock adjustment
    await adjustCollectionPointStock(
      dispatch.collection_point_id,
      dispatch.item_type,
      dispatch.quantity
    )
    throw error
  }
  
  return data
}

/**
 * Update a dispatch (requires authentication)
 */
export async function updateDispatch(
  id: number,
  updates: Partial<Omit<Dispatch, 'id' | 'created_at' | 'created_by'>>
): Promise<Dispatch> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('dispatches')
    .update(updates)
    .eq('id', id)
    .select('*, collection_point:collection_points(*), gs_division:gs_divisions(*, ds_division:ds_divisions(*, district:districts(*)))')
    .single()
  
  if (error) {
    console.error('Error updating dispatch:', error)
    throw error
  }
  
  return data
}

/**
 * Mark a dispatch as delivered
 */
export async function markDispatchDelivered(
  id: number,
  deliveredBy: string
): Promise<Dispatch> {
  return updateDispatch(id, {
    status: 'delivered',
    delivered_by: deliveredBy,
    delivered_at: new Date().toISOString(),
  })
}

/**
 * Get aggregate statistics for dispatches
 */
export async function getDispatchesStats(filters?: DispatchFilters) {
  const supabase = await createClient()
  
  let query = supabase
    .from('dispatches')
    .select('status, quantity')
  
  // Apply filters
  if (filters?.collection_point_id) {
    query = query.eq('collection_point_id', filters.collection_point_id)
  }
  if (filters?.gs_division_id) {
    query = query.eq('gs_division_id', filters.gs_division_id)
  }
  if (filters?.status) {
    query = query.eq('status', filters.status)
  }
  
  const { data, error } = await query
  
  if (error) {
    console.error('Error fetching dispatches stats:', error)
    throw error
  }
  
  // Calculate statistics
  const stats = {
    total: data?.length || 0,
    in_transit: data?.filter(d => d.status === 'in-transit').length || 0,
    delivered: data?.filter(d => d.status === 'delivered').length || 0,
    total_quantity: data?.reduce((sum, d) => sum + d.quantity, 0) || 0,
  }
  
  return stats
}
