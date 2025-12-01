'use client'

import { useEffect } from 'react'
import { useAuth } from '@/lib/contexts/auth-context'
import { useRouter } from 'next/navigation'
import { CoordinatorsClient } from '@/components/admin/coordinators-client'
import { ProtectedRoute } from '@/components/coordinator/protected-route'

export default function CoordinatorsPage() {
  const { role, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && role !== 'super_admin') {
      router.push('/coordinator/login')
    }
  }, [role, isLoading, router])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (role !== 'super_admin') {
    return null
  }

  return (
    <ProtectedRoute requiredRole="super_admin">
      <CoordinatorsClient />
    </ProtectedRoute>
  )
}
