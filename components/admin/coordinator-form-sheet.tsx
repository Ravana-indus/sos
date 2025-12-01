'use client'

import { useState, useEffect } from 'react'
import { BottomSheet } from '@/components/mobile/bottom-sheet'
import { useToast } from '@/lib/hooks/use-toast'
import { createClient } from '@/lib/supabase/client'

interface CoordinatorFormSheetProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  coordinator?: {
    id: string
    email: string
    name: string
    role: 'super_admin' | 'coordinator'
    assigned_areas?: {
      districts?: any[]
      ds_divisions?: any[]
      gs_divisions?: any[]
    }
  }
}

interface GeographicArea {
  id: number
  name_en: string
  code: string
}

export function CoordinatorFormSheet({
  isOpen,
  onClose,
  onSuccess,
  coordinator,
}: CoordinatorFormSheetProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [role, setRole] = useState<'super_admin' | 'coordinator'>('coordinator')
  const [selectedDistricts, setSelectedDistricts] = useState<number[]>([])
  const [selectedDSDivisions, setSelectedDSDivisions] = useState<number[]>([])
  const [selectedGSDivisions, setSelectedGSDivisions] = useState<number[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [districts, setDistricts] = useState<GeographicArea[]>([])
  const [dsDivisions, setDSDivisions] = useState<GeographicArea[]>([])
  const [gsDivisions, setGSDivisions] = useState<GeographicArea[]>([])
  const [isLoadingAreas, setIsLoadingAreas] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    if (isOpen) {
      loadGeographicAreas()
      if (coordinator) {
        setEmail(coordinator.email)
        setName(coordinator.name)
        setRole(coordinator.role)
        if (coordinator.assigned_areas) {
          setSelectedDistricts(
            coordinator.assigned_areas.districts?.map((d) => d.id) || []
          )
          setSelectedDSDivisions(
            coordinator.assigned_areas.ds_divisions?.map((d) => d.id) || []
          )
          setSelectedGSDivisions(
            coordinator.assigned_areas.gs_divisions?.map((d) => d.id) || []
          )
        }
      } else {
        resetForm()
      }
    }
  }, [isOpen, coordinator])

  const loadGeographicAreas = async () => {
    try {
      setIsLoadingAreas(true)
      const supabase = createClient()

      // Load districts
      const { data: districtsData } = await supabase
        .from('districts')
        .select('id, name_en, code')
        .order('name_en')

      // Load DS divisions
      const { data: dsDivisionsData } = await supabase
        .from('ds_divisions')
        .select('id, name_en, code')
        .order('name_en')

      // Load GS divisions
      const { data: gsDivisionsData } = await supabase
        .from('gs_divisions')
        .select('id, name_en, code')
        .order('name_en')

      setDistricts(districtsData || [])
      setDSDivisions(dsDivisionsData || [])
      setGSDivisions(gsDivisionsData || [])
    } catch (error) {
      console.error('Error loading geographic areas:', error)
      toast({
        title: 'Error',
        description: 'Failed to load geographic areas',
        variant: 'destructive',
      })
    } finally {
      setIsLoadingAreas(false)
    }
  }

  const resetForm = () => {
    setEmail('')
    setPassword('')
    setName('')
    setRole('coordinator')
    setSelectedDistricts([])
    setSelectedDSDivisions([])
    setSelectedGSDivisions([])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!email || !name || (!coordinator && !password)) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      })
      return
    }

    try {
      setIsSubmitting(true)

      if (coordinator) {
        // Update existing coordinator
        const response = await fetch(`/api/admin/coordinators/${coordinator.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            assigned_areas: {
              districts: selectedDistricts,
              ds_divisions: selectedDSDivisions,
              gs_divisions: selectedGSDivisions,
            },
          }),
        })

        if (!response.ok) {
          throw new Error('Failed to update coordinator')
        }

        toast({
          title: 'Success',
          description: 'Coordinator updated successfully',
        })
      } else {
        // Create new coordinator
        const response = await fetch('/api/admin/coordinators', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email,
            password,
            name,
            role,
            assigned_areas: {
              districts: selectedDistricts,
              ds_divisions: selectedDSDivisions,
              gs_divisions: selectedGSDivisions,
            },
          }),
        })

        if (!response.ok) {
          const data = await response.json()
          throw new Error(data.error || 'Failed to create coordinator')
        }

        toast({
          title: 'Success',
          description: 'Coordinator created successfully',
        })
      }

      onSuccess()
    } catch (error) {
      console.error('Error saving coordinator:', error)
      toast({
        title: 'Error',
        description:
          error instanceof Error ? error.message : 'Failed to save coordinator',
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const toggleArea = (
    areaId: number,
    selectedAreas: number[],
    setSelectedAreas: (areas: number[]) => void
  ) => {
    if (selectedAreas.includes(areaId)) {
      setSelectedAreas(selectedAreas.filter((id) => id !== areaId))
    } else {
      setSelectedAreas([...selectedAreas, areaId])
    }
  }

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title={coordinator ? 'Edit Coordinator' : 'Add Coordinator'}>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email *
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={!!coordinator}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
            required
          />
        </div>

        {/* Password (only for new coordinators) */}
        {!coordinator && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password *
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
              minLength={8}
            />
            <p className="text-xs text-gray-500 mt-1">
              Minimum 8 characters
            </p>
          </div>
        )}

        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Name *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={!!coordinator}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
            required
          />
        </div>

        {/* Role */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Role *
          </label>
          <select
            value={role}
            onChange={(e) =>
              setRole(e.target.value as 'super_admin' | 'coordinator')
            }
            disabled={!!coordinator}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
          >
            <option value="coordinator">Coordinator</option>
            <option value="super_admin">Super Admin</option>
          </select>
        </div>

        {/* Assigned Areas (only for coordinators) */}
        {role === 'coordinator' && (
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900">Assigned Areas</h3>

            {isLoadingAreas ? (
              <div className="text-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              </div>
            ) : (
              <>
                {/* Districts */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Districts
                  </label>
                  <div className="max-h-40 overflow-y-auto border border-gray-300 rounded-lg p-2 space-y-1">
                    {districts.map((district) => (
                      <label
                        key={district.id}
                        className="flex items-center space-x-2 p-2 hover:bg-gray-50 rounded cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedDistricts.includes(district.id)}
                          onChange={() =>
                            toggleArea(
                              district.id,
                              selectedDistricts,
                              setSelectedDistricts
                            )
                          }
                          className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm">{district.name_en}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* DS Divisions */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    DS Divisions
                  </label>
                  <div className="max-h-40 overflow-y-auto border border-gray-300 rounded-lg p-2 space-y-1">
                    {dsDivisions.map((division) => (
                      <label
                        key={division.id}
                        className="flex items-center space-x-2 p-2 hover:bg-gray-50 rounded cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedDSDivisions.includes(division.id)}
                          onChange={() =>
                            toggleArea(
                              division.id,
                              selectedDSDivisions,
                              setSelectedDSDivisions
                            )
                          }
                          className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm">{division.name_en}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* GS Divisions */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    GS Divisions
                  </label>
                  <div className="max-h-40 overflow-y-auto border border-gray-300 rounded-lg p-2 space-y-1">
                    {gsDivisions.map((division) => (
                      <label
                        key={division.id}
                        className="flex items-center space-x-2 p-2 hover:bg-gray-50 rounded cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedGSDivisions.includes(division.id)}
                          onChange={() =>
                            toggleArea(
                              division.id,
                              selectedGSDivisions,
                              setSelectedGSDivisions
                            )
                          }
                          className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm">{division.name_en}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Submit Button */}
        <div className="sticky bottom-0 bg-white pt-4 border-t">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {isSubmitting
              ? 'Saving...'
              : coordinator
                ? 'Update Coordinator'
                : 'Create Coordinator'}
          </button>
        </div>
      </form>
    </BottomSheet>
  )
}
