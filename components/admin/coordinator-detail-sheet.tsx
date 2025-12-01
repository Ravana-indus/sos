'use client'

import { useState } from 'react'
import { Mail, MapPin, Shield, Calendar, Edit, UserX } from 'lucide-react'
import { BottomSheet } from '@/components/mobile/bottom-sheet'
import { CoordinatorFormSheet } from '@/components/admin/coordinator-form-sheet'
import { useToast } from '@/lib/hooks/use-toast'

interface Coordinator {
  id: string
  email: string
  name: string
  role: 'super_admin' | 'coordinator'
  is_active: boolean
  assigned_areas?: {
    districts?: any[]
    ds_divisions?: any[]
    gs_divisions?: any[]
  }
  created_at: string
  updated_at: string
}

interface CoordinatorDetailSheetProps {
  isOpen: boolean
  onClose: () => void
  coordinator: Coordinator
  onUpdate: () => void
}

export function CoordinatorDetailSheet({
  isOpen,
  onClose,
  coordinator,
  onUpdate,
}: CoordinatorDetailSheetProps) {
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeactivating, setIsDeactivating] = useState(false)
  const { toast } = useToast()

  const handleDeactivate = async () => {
    if (
      !confirm(
        `Are you sure you want to deactivate ${coordinator.name}? They will lose access immediately.`
      )
    ) {
      return
    }

    try {
      setIsDeactivating(true)
      const response = await fetch(`/api/admin/coordinators/${coordinator.id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to deactivate coordinator')
      }

      toast({
        title: 'Success',
        description: 'Coordinator deactivated successfully',
      })

      onUpdate()
      onClose()
    } catch (error) {
      console.error('Error deactivating coordinator:', error)
      toast({
        title: 'Error',
        description: 'Failed to deactivate coordinator',
        variant: 'destructive',
      })
    } finally {
      setIsDeactivating(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  return (
    <>
      <BottomSheet isOpen={isOpen} onClose={onClose} title="Coordinator Details">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-semibold mx-auto mb-3">
              {coordinator.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .toUpperCase()
                .slice(0, 2)}
            </div>
            <h2 className="text-xl font-semibold text-gray-900">
              {coordinator.name}
            </h2>
            <div className="flex items-center justify-center space-x-2 mt-2">
              <span
                className={`px-3 py-1 text-sm rounded-full ${
                  coordinator.is_active
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {coordinator.is_active ? 'Active' : 'Inactive'}
              </span>
              <span className="px-3 py-1 text-sm bg-blue-100 text-blue-800 rounded-full">
                {coordinator.role === 'super_admin' ? 'Super Admin' : 'Coordinator'}
              </span>
            </div>
          </div>

          {/* Contact Info */}
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <Mail className="h-5 w-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="text-gray-900">{coordinator.email}</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Shield className="h-5 w-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-sm text-gray-500">Role</p>
                <p className="text-gray-900">
                  {coordinator.role === 'super_admin'
                    ? 'Super Administrator'
                    : 'Coordinator'}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Calendar className="h-5 w-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-sm text-gray-500">Created</p>
                <p className="text-gray-900">{formatDate(coordinator.created_at)}</p>
              </div>
            </div>
          </div>

          {/* Assigned Areas */}
          {coordinator.role === 'coordinator' && coordinator.assigned_areas && (
            <div>
              <div className="flex items-center space-x-2 mb-3">
                <MapPin className="h-5 w-5 text-gray-400" />
                <h3 className="font-medium text-gray-900">Assigned Areas</h3>
              </div>

              <div className="space-y-3">
                {coordinator.assigned_areas.districts &&
                  coordinator.assigned_areas.districts.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">
                        Districts ({coordinator.assigned_areas.districts.length})
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {coordinator.assigned_areas.districts.map((district) => (
                          <span
                            key={district.id}
                            className="px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-full"
                          >
                            {district.name_en}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                {coordinator.assigned_areas.ds_divisions &&
                  coordinator.assigned_areas.ds_divisions.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">
                        DS Divisions ({coordinator.assigned_areas.ds_divisions.length})
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {coordinator.assigned_areas.ds_divisions.map((division) => (
                          <span
                            key={division.id}
                            className="px-3 py-1 bg-green-50 text-green-700 text-sm rounded-full"
                          >
                            {division.name_en}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                {coordinator.assigned_areas.gs_divisions &&
                  coordinator.assigned_areas.gs_divisions.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">
                        GS Divisions ({coordinator.assigned_areas.gs_divisions.length})
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {coordinator.assigned_areas.gs_divisions.map((division) => (
                          <span
                            key={division.id}
                            className="px-3 py-1 bg-purple-50 text-purple-700 text-sm rounded-full"
                          >
                            {division.name_en}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                {(!coordinator.assigned_areas.districts ||
                  coordinator.assigned_areas.districts.length === 0) &&
                  (!coordinator.assigned_areas.ds_divisions ||
                    coordinator.assigned_areas.ds_divisions.length === 0) &&
                  (!coordinator.assigned_areas.gs_divisions ||
                    coordinator.assigned_areas.gs_divisions.length === 0) && (
                    <p className="text-sm text-gray-500">No areas assigned</p>
                  )}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="space-y-3 pt-4 border-t">
            <button
              onClick={() => setIsEditOpen(true)}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Edit className="h-5 w-5" />
              <span>Edit Areas</span>
            </button>

            {coordinator.is_active && (
              <button
                onClick={handleDeactivate}
                disabled={isDeactivating}
                className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400"
              >
                <UserX className="h-5 w-5" />
                <span>{isDeactivating ? 'Deactivating...' : 'Deactivate'}</span>
              </button>
            )}
          </div>
        </div>
      </BottomSheet>

      {/* Edit Form */}
      <CoordinatorFormSheet
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSuccess={() => {
          setIsEditOpen(false)
          onUpdate()
        }}
        coordinator={coordinator}
      />
    </>
  )
}
