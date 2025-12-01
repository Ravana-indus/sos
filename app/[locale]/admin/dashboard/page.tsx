'use client'

import { useEffect } from 'react'
import { useAuth } from '@/lib/contexts/auth-context'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Users, FileText, BarChart3, Settings } from 'lucide-react'
import { ProtectedRoute } from '@/components/coordinator/protected-route'
import { StickyHeader } from '@/components/mobile/sticky-header'
import { Card } from '@/components/mobile/card'

export default function AdminDashboardPage() {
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
      <div className="min-h-screen bg-gray-50">
        <StickyHeader
          title="Admin Dashboard"
          showBackButton={false}
          actions={
            <Link
              href="/coordinator/dashboard"
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              Coordinator View
            </Link>
          }
        />

        <div className="p-4">
          {/* Welcome Section */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Welcome, Admin
            </h2>
            <p className="text-gray-600">
              Manage coordinators and monitor system activity
            </p>
          </div>

          {/* Quick Actions */}
          <div className="space-y-3">
            <Link href="/admin/coordinators">
              <Card className="p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">
                      Manage Coordinators
                    </h3>
                    <p className="text-sm text-gray-600">
                      Add, edit, and manage coordinator accounts
                    </p>
                  </div>
                </div>
              </Card>
            </Link>

            <Link href="/admin/audit-logs">
              <Card className="p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <FileText className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">Audit Logs</h3>
                    <p className="text-sm text-gray-600">
                      View system activity and changes
                    </p>
                  </div>
                </div>
              </Card>
            </Link>

            <Link href="/dashboard">
              <Card className="p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                    <BarChart3 className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">
                      Public Dashboard
                    </h3>
                    <p className="text-sm text-gray-600">
                      View the public relief dashboard
                    </p>
                  </div>
                </div>
              </Card>
            </Link>

            <Card className="p-4 opacity-50">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                  <Settings className="h-6 w-6 text-gray-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">
                    System Settings
                  </h3>
                  <p className="text-sm text-gray-600">Coming soon</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Stats Section */}
          <div className="mt-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Quick Stats
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <Card className="p-4">
                <p className="text-sm text-gray-600 mb-1">Active Coordinators</p>
                <p className="text-2xl font-bold text-gray-900">-</p>
              </Card>
              <Card className="p-4">
                <p className="text-sm text-gray-600 mb-1">Total Actions</p>
                <p className="text-2xl font-bold text-gray-900">-</p>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}
