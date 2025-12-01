import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/route'
import { z } from 'zod'

// Note: Coordinator creation schema would go here when implemented
// Currently using placeholder implementation

/**
 * GET /api/admin/coordinators
 * Get all coordinators with their assigned areas
 */
export async function GET(_request: NextRequest) {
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

    // Get all coordinator areas
    const { data: coordinatorAreas, error: areasError } = await supabase
      .from('coordinator_areas')
      .select(
        `
        *,
        districts(id, name_en, name_si, name_ta, code),
        ds_divisions(id, name_en, name_si, name_ta, code),
        gs_divisions(id, name_en, name_si, name_ta, code)
      `
      )

    if (areasError) {
      console.error('Error fetching coordinator areas:', areasError)
      return NextResponse.json(
        { error: 'Failed to fetch coordinators' },
        { status: 500 }
      )
    }

    // Group areas by user_id
    const userAreasMap = new Map<
      string,
      {
        districts: any[]
        ds_divisions: any[]
        gs_divisions: any[]
      }
    >()

    coordinatorAreas?.forEach((area) => {
      if (!userAreasMap.has(area.user_id)) {
        userAreasMap.set(area.user_id, {
          districts: [],
          ds_divisions: [],
          gs_divisions: [],
        })
      }

      const userAreas = userAreasMap.get(area.user_id)!
      if (area.district_id && area.districts) {
        userAreas.districts.push(area.districts)
      }
      if (area.ds_division_id && area.ds_divisions) {
        userAreas.ds_divisions.push(area.ds_divisions)
      }
      if (area.gs_division_id && area.gs_divisions) {
        userAreas.gs_divisions.push(area.gs_divisions)
      }
    })

    // Get user details from Supabase Admin API
    // Note: This requires service role key
    const coordinators = []
    for (const [userId, areas] of userAreasMap.entries()) {
      // In production, you would fetch user details from auth.users
      // using the Supabase Admin API
      coordinators.push({
        id: userId,
        email: 'coordinator@example.com', // Placeholder
        name: 'Coordinator Name', // Placeholder
        role: 'coordinator',
        is_active: true,
        assigned_areas: areas,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
    }

    return NextResponse.json({ coordinators })
  } catch (error) {
    console.error('Error in GET /api/admin/coordinators:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/admin/coordinators
 * Create a new coordinator
 */
export async function POST(request: NextRequest) {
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

    const body = await request.json()
    // const validatedData = createCoordinatorSchema.parse(body)

    // Create user using Supabase Admin API
    // Note: This requires service role key and should be done server-side
    // For now, this is a placeholder implementation

    // In production, you would:
    // 1. Create user with supabase.auth.admin.createUser()
    // 2. Set user metadata (role, name)
    // 3. Insert coordinator_areas records
    // The validatedData would be used here
    console.log('Coordinator creation requested:', body)

    return NextResponse.json(
      {
        message:
          'Coordinator creation requires Supabase Admin API implementation',
      },
      { status: 501 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }

    console.error('Error in POST /api/admin/coordinators:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
