import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/route'
import { z } from 'zod'
import { updateCoordinatorAreas } from '@/lib/db/coordinators'

const updateAreasSchema = z.object({
  assigned_areas: z.object({
    districts: z.array(z.number()).optional(),
    ds_divisions: z.array(z.number()).optional(),
    gs_divisions: z.array(z.number()).optional(),
  }),
})

/**
 * GET /api/admin/coordinators/[id]
 * Get a single coordinator with assigned areas
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()

    // Check if user is super admin
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const role = user.app_metadata?.role || user.user_metadata?.role
    if (role !== 'super_admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
    const userId = id

    // Get coordinator areas
    const { data: areas, error } = await supabase
      .from('coordinator_areas')
      .select(
        `
        *,
        districts(id, name_en, name_si, name_ta, code),
        ds_divisions(id, name_en, name_si, name_ta, code),
        gs_divisions(id, name_en, name_si, name_ta, code)
      `
      )
      .eq('user_id', userId)

    if (error) {
      console.error('Error fetching coordinator:', error)
      return NextResponse.json(
        { error: 'Failed to fetch coordinator' },
        { status: 500 }
      )
    }

    if (!areas || areas.length === 0) {
      return NextResponse.json(
        { error: 'Coordinator not found' },
        { status: 404 }
      )
    }

    // Group areas
    const assignedAreas = {
      districts: areas
        .filter((a) => a.district_id && a.districts)
        .map((a) => a.districts),
      ds_divisions: areas
        .filter((a) => a.ds_division_id && a.ds_divisions)
        .map((a) => a.ds_divisions),
      gs_divisions: areas
        .filter((a) => a.gs_division_id && a.gs_divisions)
        .map((a) => a.gs_divisions),
    }

    // In production, fetch user details from auth.users
    const coordinator = {
      id: userId,
      email: 'coordinator@example.com', // Placeholder
      name: 'Coordinator Name', // Placeholder
      role: 'coordinator',
      is_active: true,
      assigned_areas: assignedAreas,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    return NextResponse.json({ coordinator })
  } catch (error) {
    console.error('Error in GET /api/admin/coordinators/[id]:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/admin/coordinators/[id]
 * Update coordinator assigned areas
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()

    // Check if user is super admin
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const role = user.app_metadata?.role || user.user_metadata?.role
    if (role !== 'super_admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
    const userId = id
    const body = await request.json()
    const validatedData = updateAreasSchema.parse(body)

    // Update coordinator areas
    await updateCoordinatorAreas(userId, validatedData.assigned_areas)

    return NextResponse.json({
      message: 'Coordinator areas updated successfully',
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }

    console.error('Error in PATCH /api/admin/coordinators/[id]:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/admin/coordinators/[id]
 * Deactivate a coordinator
 */
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    await params // Await params even if not used to satisfy type checker

    // Check if user is super admin
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const role = user.app_metadata?.role || user.user_metadata?.role
    if (role !== 'super_admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Note: Deactivating users requires Supabase Admin API
    // This would use supabase.auth.admin.updateUserById()

    return NextResponse.json(
      {
        message:
          'Coordinator deactivation requires Supabase Admin API implementation',
      },
      { status: 501 }
    )
  } catch (error) {
    console.error('Error in DELETE /api/admin/coordinators/[id]:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
