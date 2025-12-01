import { createClient } from '@/lib/supabase/server'
import type { Need, NeedFilters, PaginatedResponse, PaginationParams } from '@/lib/types/database'

/**
 * Get needs with optional filtering and pagination
 */
export async function getNeeds(
  filters?: NeedFilters,
  pagination?: PaginationParams
): Promise<PaginatedResponse<Need>> {
  const supabase = await createClient()
  
  let query = supabase
    .from('needs')
    .select('*, gs_division:gs_divisions(*, ds_division:ds_divisions(*, district:districts(*))), ds_division:ds_divisions(*, district:districts(*))', { count: 'exact' })
  
  // Apply filters
  if (filters?.gs_division_id) {
    query = query.eq('gs_division_id', filters.gs_division_id)
  }
  if (filters?.ds_division_id) {
    query = query.eq('ds_division_id', filters.ds_division_id)
  }
  if (filters?.status) {
    query = query.eq('status', filters.status)
  }
  if (filters?.priority) {
    query = query.eq('priority', filters.priority)
  }
  if (filters?.item_type) {
    query = query.ilike('item_type', `%${filters.item_type}%`)
  }
  
  // Apply district filter through joins
  if (filters?.district_id) {
    query = query.or(
      `ds_division.district_id.eq.${filters.district_id},gs_division.ds_division.district_id.eq.${filters.district_id}`
    )
  }
  
  // Apply pagination
  const page = pagination?.page || 1
  const pageSize = pagination?.pageSize || 50
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1
  
  query = query.range(from, to).order('created_at', { ascending: false })
  
  const { data, error, count } = await query
  
  if (error) {
    console.error('Error fetching needs:', error)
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
 * Get a single need by ID
 */
export async function getNeedById(id: number): Promise<Need | null> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('needs')
    .select('*, gs_division:gs_divisions(*, ds_division:ds_divisions(*, district:districts(*))), ds_division:ds_divisions(*, district:districts(*))')
    .eq('id', id)
    .single()
  
  if (error) {
    console.error('Error fetching need:', error)
    return null
  }
  
  return data
}

/**
 * Create a new need (requires authentication)
 */
export async function createNeed(need: Omit<Need, 'id' | 'created_at' | 'updated_at'>): Promise<Need> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('needs')
    .insert(need)
    .select('*, gs_division:gs_divisions(*, ds_division:ds_divisions(*, district:districts(*))), ds_division:ds_divisions(*, district:districts(*))')
    .single()
  
  if (error) {
    console.error('Error creating need:', error)
    throw error
  }
  
  return data
}

/**
 * Update a need (requires authentication)
 */
export async function updateNeed(
  id: number,
  updates: Partial<Omit<Need, 'id' | 'created_at' | 'created_by'>>
): Promise<Need> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('needs')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('*, gs_division:gs_divisions(*, ds_division:ds_divisions(*, district:districts(*))), ds_division:ds_divisions(*, district:districts(*))')
    .single()
  
  if (error) {
    console.error('Error updating need:', error)
    throw error
  }
  
  return data
}

/**
 * Delete a need (requires authentication)
 */
export async function deleteNeed(id: number): Promise<void> {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('needs')
    .delete()
    .eq('id', id)
  
  if (error) {
    console.error('Error deleting need:', error)
    throw error
  }
}

/**
 * Get aggregate statistics for needs
 */
export async function getNeedsStats(filters?: NeedFilters) {
  const supabase = await createClient()
  
  let query = supabase
    .from('needs')
    .select('status, priority, quantity_needed')
  
  // Apply filters
  if (filters?.gs_division_id) {
    query = query.eq('gs_division_id', filters.gs_division_id)
  }
  if (filters?.ds_division_id) {
    query = query.eq('ds_division_id', filters.ds_division_id)
  }
  if (filters?.status) {
    query = query.eq('status', filters.status)
  }
  
  const { data, error } = await query
  
  if (error) {
    console.error('Error fetching needs stats:', error)
    throw error
  }
  
  // Calculate statistics
  const stats = {
    total: data?.length || 0,
    active: data?.filter(n => n.status === 'active').length || 0,
    fulfilled: data?.filter(n => n.status === 'fulfilled').length || 0,
    closed: data?.filter(n => n.status === 'closed').length || 0,
    high_priority: data?.filter(n => n.priority === 'high').length || 0,
    medium_priority: data?.filter(n => n.priority === 'medium').length || 0,
    low_priority: data?.filter(n => n.priority === 'low').length || 0,
    total_quantity: data?.reduce((sum, n) => sum + n.quantity_needed, 0) || 0,
  }
  
  return stats
}
