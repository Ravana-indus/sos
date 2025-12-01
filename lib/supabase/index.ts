// Export all Supabase client utilities
export { createClient as createBrowserClient } from './client'
export { createClient as createServerClient } from './server'
export { createClient as createRouteClient, createServiceClient } from './route'
export { updateSession } from './middleware'

// Export authentication helpers
export {
  getCurrentUser,
  getCurrentSession,
  isAuthenticated,
  signIn,
  signOut,
  getUserRole,
  getAssignedAreas,
  hasAreaAccess,
} from './auth-helpers'
