'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/contexts/auth-context'
import { useAppTranslations } from '@/lib/hooks/use-translations'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRole?: 'coordinator' | 'super_admin'
  redirectTo?: string
}

export function ProtectedRoute({
  children,
  requiredRole = 'coordinator',
  redirectTo = '/coordinator/login',
}: ProtectedRouteProps) {
  const { user, role, isLoading } = useAuth()
  const router = useRouter()
  const t = useAppTranslations()

  useEffect(() => {
    if (!isLoading) {
      // Not authenticated
      if (!user) {
        router.push(redirectTo)
        return
      }

      // Check role requirements
      if (requiredRole === 'super_admin' && role !== 'super_admin') {
        router.push('/coordinator/dashboard')
        return
      }

      if (role === 'anon') {
        router.push(redirectTo)
        return
      }
    }
  }, [user, role, isLoading, router, redirectTo, requiredRole])

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{t.common('loading')}</p>
        </div>
      </div>
    )
  }

  // Show unauthorized state
  if (!user || role === 'anon') {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">{t.auth('unauthorized')}</p>
        </div>
      </div>
    )
  }

  // Check role authorization
  if (requiredRole === 'super_admin' && role !== 'super_admin') {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">{t.auth('unauthorized')}</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
