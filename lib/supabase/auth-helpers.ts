import { createClient as createServerClient } from './server'
import { createClient as createBrowserClient } from './client'
import type { User } from '@supabase/supabase-js'

/**
 * Get the current authenticated user from server components
 */
export async function getCurrentUser() {
  const supabase = await createServerClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error) {
    console.error('Error fetching user:', error)
    return null
  }

  return user
}

/**
 * Get the current session from server components
 */
export async function getCurrentSession() {
  const supabase = await createServerClient()
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession()

  if (error) {
    console.error('Error fetching session:', error)
    return null
  }

  return session
}

/**
 * Check if user is authenticated (server-side)
 */
export async function isAuthenticated() {
  const user = await getCurrentUser()
  return !!user
}

/**
 * Sign in with email and password (client-side)
 */
export async function signIn(email: string, password: string) {
  const supabase = createBrowserClient()
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    throw error
  }

  return data
}

/**
 * Sign out (client-side)
 */
export async function signOut() {
  const supabase = createBrowserClient()
  const { error } = await supabase.auth.signOut()

  if (error) {
    throw error
  }
}

/**
 * Get user role from JWT claims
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
 * Get assigned areas from JWT claims
 */
export function getAssignedAreas(user: User | null) {
  if (!user) return null
  
  return user.app_metadata?.assigned_areas || user.user_metadata?.assigned_areas || null
}

/**
 * Check if user has access to a specific area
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
