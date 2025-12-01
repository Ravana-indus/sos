import type { User } from '@supabase/supabase-js'

/**
 * Get user role from JWT claims (client-side)
 */
export function getUserRole(user: User | null): 'super_admin' | 'coordinator' | 'anon' {
  if (!user) return 'anon'
  
  // Check for role in user metadata or app_metadata
  const role = user.app_metadata?.role || user.user_metadata?.role
  
  if (role === 'super_admin' || role === 'coordinator') {
    return role
  }
  
  return 'anon'
}

/**
 * Get assigned areas from JWT claims (client-side)
 */
export function getAssignedAreas(user: User | null) {
  if (!user) return null
  
  return user.app_metadata?.assigned_areas || user.user_metadata?.assigned_areas || null
}

/**
 * Check if user has access to a specific area (client-side)
 */
export function hasAreaAccess(
  user: User | null,
  areaType: 'district' | 'ds_division' | 'gs_division',
  areaId: number
): boolean {
  const role = getUserRole(user)
  
  // Super admins have access to everything
  if (role === 'super_admin') return true
  
  // Coordinators need to check assigned areas
  if (role === 'coordinator') {
    const assignedAreas = getAssignedAreas(user)
    if (!assignedAreas) return false
    
    const areaKey = `${areaType}s` // Convert to plural
    const areas = assignedAreas[areaKey] || []
    
    return areas.includes(areaId)
  }
  
  return false
}
