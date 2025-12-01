import { createClient } from '@/lib/supabase/server'

export interface Coordinator {
  id: string
  email: string
  name: string
  role: 'super_admin' | 'coordinator'
  is_active: boolean
  created_at: string
  updated_at: string
  assigned_areas?: {
    districts?: number[]
    ds_divisions?: number[]
    gs_divisions?: number[]
  }
}

export interface CoordinatorWithAreas extends Coordinator {
  coordinator_areas: Array<{
    id: number
    district_id?: number
    ds_division_id?: number
    gs_division_id?: number
  }>
}

/**
 * Get all coordinators with their assigned areas
 */
export async function getCoordinators(): Promise<CoordinatorWithAreas[]> {
  const supabase = await createClient()

  // Get all users from auth.users (requires service role or admin access)
  // For now, we'll query coordinator_areas and join with user metadata
  const { data: coordinatorAreas, error: areasError } = await supabase
    .from('coordinator_areas')
    .select('*')

  if (areasError) {
    console.error('Error fetching coordinator areas:', areasError)
    throw areasError
  }

  // Group areas by user_id
  const userAreasMap = new Map<string, typeof coordinatorAreas>()
  coordinatorAreas?.forEach((area) => {
    if (!userAreasMap.has(area.user_id)) {
      userAreasMap.set(area.user_id, [])
    }
    userAreasMap.get(area.user_id)!.push(area)
  })

  // Get user details from auth
  const userIds = Array.from(userAreasMap.keys())
  const coordinators: CoordinatorWithAreas[] = []

  // Note: In production, you'd need to use Supabase Admin API or a database function
  // to fetch user details. For now, we'll return a placeholder structure.
  // This would typically be done via a database function or admin API call.

  for (const userId of userIds) {
    const areas = userAreasMap.get(userId) || []
    
    // Placeholder - in production, fetch actual user data
    coordinators.push({
      id: userId,
      email: 'coordinator@example.com', // Would come from auth.users
      name: 'Coordinator Name', // Would come from user metadata
      role: 'coordinator',
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      coordinator_areas: areas,
    })
  }

  return coordinators
}

/**
 * Get a single coordinator by ID
 */
export async function getCoordinator(
  userId: string
): Promise<CoordinatorWithAreas | null> {
  const supabase = await createClient()

  const { data: areas, error } = await supabase
    .from('coordinator_areas')
    .select('*')
    .eq('user_id', userId)

  if (error) {
    console.error('Error fetching coordinator:', error)
    throw error
  }

  if (!areas || areas.length === 0) {
    return null
  }

  // Placeholder - in production, fetch actual user data
  return {
    id: userId,
    email: 'coordinator@example.com',
    name: 'Coordinator Name',
    role: 'coordinator',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    coordinator_areas: areas,
  }
}

/**
 * Create a new coordinator with assigned areas
 */
export async function createCoordinator(data: {
  email: string
  password: string
  name: string
  role: 'super_admin' | 'coordinator'
  assigned_areas?: {
    districts?: number[]
    ds_divisions?: number[]
    gs_divisions?: number[]
  }
}): Promise<{ userId: string }> {
  const supabase = await createClient()

  // Note: Creating users requires Supabase Admin API
  // This would typically be done via an API route with admin privileges
  // For now, this is a placeholder that would need to be implemented
  // in an API route with proper admin authentication

  throw new Error(
    'Coordinator creation must be done via API route with admin privileges'
  )
}

/**
 * Update coordinator assigned areas
 */
export async function updateCoordinatorAreas(
  userId: string,
  areas: {
    districts?: number[]
    ds_divisions?: number[]
    gs_divisions?: number[]
  }
): Promise<void> {
  const supabase = await createClient()

  // Delete existing areas
  const { error: deleteError } = await supabase
    .from('coordinator_areas')
    .delete()
    .eq('user_id', userId)

  if (deleteError) {
    console.error('Error deleting coordinator areas:', deleteError)
    throw deleteError
  }

  // Insert new areas
  const areasToInsert = []

  if (areas.districts) {
    areasToInsert.push(
      ...areas.districts.map((districtId) => ({
        user_id: userId,
        district_id: districtId,
      }))
    )
  }

  if (areas.ds_divisions) {
    areasToInsert.push(
      ...areas.ds_divisions.map((dsDivisionId) => ({
        user_id: userId,
        ds_division_id: dsDivisionId,
      }))
    )
  }

  if (areas.gs_divisions) {
    areasToInsert.push(
      ...areas.gs_divisions.map((gsDivisionId) => ({
        user_id: userId,
        gs_division_id: gsDivisionId,
      }))
    )
  }

  if (areasToInsert.length > 0) {
    const { error: insertError } = await supabase
      .from('coordinator_areas')
      .insert(areasToInsert)

    if (insertError) {
      console.error('Error inserting coordinator areas:', insertError)
      throw insertError
    }
  }
}

/**
 * Deactivate a coordinator
 */
export async function deactivateCoordinator(userId: string): Promise<void> {
  // Note: Deactivating users requires Supabase Admin API
  // This would typically be done via an API route with admin privileges
  throw new Error(
    'Coordinator deactivation must be done via API route with admin privileges'
  )
}

/**
 * Get audit logs with optional filters
 */
export async function getAuditLogs(filters?: {
  user_id?: string
  table_name?: string
  action?: string
  start_date?: string
  end_date?: string
  limit?: number
  offset?: number
}): Promise<{
  data: Array<{
    id: number
    user_id: string
    action: string
    table_name: string
    record_id: number
    old_values?: Record<string, unknown>
    new_values?: Record<string, unknown>
    created_at: string
  }>
  count: number
}> {
  const supabase = await createClient()

  let query = supabase.from('audit_logs').select('*', { count: 'exact' })

  if (filters?.user_id) {
    query = query.eq('user_id', filters.user_id)
  }

  if (filters?.table_name) {
    query = query.eq('table_name', filters.table_name)
  }

  if (filters?.action) {
    query = query.eq('action', filters.action)
  }

  if (filters?.start_date) {
    query = query.gte('created_at', filters.start_date)
  }

  if (filters?.end_date) {
    query = query.lte('created_at', filters.end_date)
  }

  query = query.order('created_at', { ascending: false })

  if (filters?.limit) {
    query = query.limit(filters.limit)
  }

  if (filters?.offset) {
    query = query.range(
      filters.offset,
      filters.offset + (filters.limit || 50) - 1
    )
  }

  const { data, error, count } = await query

  if (error) {
    console.error('Error fetching audit logs:', error)
    throw error
  }

  return {
    data: data || [],
    count: count || 0,
  }
}

/**
 * Export audit logs to CSV
 */
export async function exportAuditLogs(filters?: {
  user_id?: string
  table_name?: string
  action?: string
  start_date?: string
  end_date?: string
}): Promise<string> {
  const { data } = await getAuditLogs({ ...filters, limit: 10000 })

  // Convert to CSV
  const headers = [
    'ID',
    'User ID',
    'Action',
    'Table',
    'Record ID',
    'Old Values',
    'New Values',
    'Created At',
  ]
  const rows = data.map((log) => [
    log.id,
    log.user_id,
    log.action,
    log.table_name,
    log.record_id,
    JSON.stringify(log.old_values || {}),
    JSON.stringify(log.new_values || {}),
    log.created_at,
  ])

  const csv = [
    headers.join(','),
    ...rows.map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    ),
  ].join('\n')

  return csv
}
