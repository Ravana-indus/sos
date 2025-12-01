import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/route'
import { z } from 'zod'

const needSchema = z.object({
  gs_division_id: z.number().nullable().optional(),
  ds_division_id: z.number().nullable().optional(),
  item_type: z.string().min(1).max(100),
  quantity_needed: z.number().int().positive(),
  priority: z.enum(['high', 'medium', 'low']),
  status: z.enum(['active', 'fulfilled', 'closed']).optional(),
})

/**
 * GET /api/coordinator/needs
 * Get needs for coordinator's assigned areas
 */
export async function GET() {
  try {
    const supabase = await createClient()

    // Check authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get coordinator's assigned areas
    const { data: assignedAreas, error: areasError } = await supabase
      .from('coordinator_areas')
      .select('district_id, ds_division_id, gs_division_id')
      .eq('user_id', user.id)

    if (areasError) {
      console.error('Error fetching assigned areas:', areasError)
      return NextResponse.json(
        { error: 'Failed to fetch assigned areas' },
        { status: 500 }
      )
    }

    // Build query based on assigned areas
    let query = supabase
      .from('needs')
      .select(
        '*, gs_division:gs_divisions(*, ds_division:ds_divisions(*, district:districts(*))), ds_division:ds_divisions(*, district:districts(*))'
      )
      .order('created_at', { ascending: false })

    // Filter by assigned areas
    if (assignedAreas && assignedAreas.length > 0) {
      const gsIds = assignedAreas
        .filter((a) => a.gs_division_id)
        .map((a) => a.gs_division_id)
      const dsIds = assignedAreas
        .filter((a) => a.ds_division_id)
        .map((a) => a.ds_division_id)
      const districtIds = assignedAreas
        .filter((a) => a.district_id)
        .map((a) => a.district_id)

      // Build OR filter for assigned areas
      const filters = []
      if (gsIds.length > 0) {
        filters.push(`gs_division_id.in.(${gsIds.join(',')})`)
      }
      if (dsIds.length > 0) {
        filters.push(`ds_division_id.in.(${dsIds.join(',')})`)
      }
      // For district-level coordinators, we need to check through the hierarchy
      if (districtIds.length > 0) {
        // This is a simplified approach - in production, you'd want to handle this more efficiently
        filters.push(
          `gs_division.ds_division.district_id.in.(${districtIds.join(',')})`
        )
        filters.push(`ds_division.district_id.in.(${districtIds.join(',')})`)
      }

      if (filters.length > 0) {
        query = query.or(filters.join(','))
      }
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching needs:', error)
      return NextResponse.json(
        { error: 'Failed to fetch needs' },
        { status: 500 }
      )
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('Error in GET /api/coordinator/needs:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/coordinator/needs
 * Create a new need
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Check authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Parse and validate request body
    const body = await request.json()
    const validationResult = needSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Invalid request data', details: validationResult.error },
        { status: 400 }
      )
    }

    const data = validationResult.data

    // Verify coordinator has access to the specified area
    const { data: assignedAreas, error: areasError } = await supabase
      .from('coordinator_areas')
      .select('district_id, ds_division_id, gs_division_id')
      .eq('user_id', user.id)

    if (areasError || !assignedAreas || assignedAreas.length === 0) {
      return NextResponse.json(
        { error: 'No assigned areas found' },
        { status: 403 }
      )
    }

    // Check if coordinator has access to the specified location
    let hasAccess = false

    if (data.gs_division_id) {
      // Check GS division access
      hasAccess = assignedAreas.some(
        (area) => area.gs_division_id === data.gs_division_id
      )

      // If not directly assigned, check if assigned to parent DS or District
      if (!hasAccess) {
        const { data: gsDivision } = await supabase
          .from('gs_divisions')
          .select('ds_division_id, ds_division:ds_divisions(district_id)')
          .eq('id', data.gs_division_id)
          .single()

        if (gsDivision) {
          const dsDivisionData = Array.isArray(gsDivision.ds_division) 
            ? gsDivision.ds_division[0] 
            : gsDivision.ds_division
          hasAccess = assignedAreas.some(
            (area) =>
              area.ds_division_id === gsDivision.ds_division_id ||
              area.district_id === dsDivisionData?.district_id
          )
        }
      }
    } else if (data.ds_division_id) {
      // Check DS division access
      hasAccess = assignedAreas.some(
        (area) => area.ds_division_id === data.ds_division_id
      )

      // If not directly assigned, check if assigned to parent District
      if (!hasAccess) {
        const { data: dsDivision } = await supabase
          .from('ds_divisions')
          .select('district_id')
          .eq('id', data.ds_division_id)
          .single()

        if (dsDivision && 'district_id' in dsDivision) {
          hasAccess = assignedAreas.some(
            (area) => area.district_id === dsDivision.district_id
          )
        }
      }
    }

    if (!hasAccess) {
      return NextResponse.json(
        { error: 'You do not have access to create needs in this area' },
        { status: 403 }
      )
    }

    // Create the need
    const { data: need, error: createError } = await supabase
      .from('needs')
      .insert({
        ...data,
        created_by: user.id,
        status: data.status || 'active',
      })
      .select(
        '*, gs_division:gs_divisions(*, ds_division:ds_divisions(*, district:districts(*))), ds_division:ds_divisions(*, district:districts(*))'
      )
      .single()

    if (createError) {
      console.error('Error creating need:', createError)
      return NextResponse.json(
        { error: 'Failed to create need' },
        { status: 500 }
      )
    }

    return NextResponse.json({ data: need }, { status: 201 })
  } catch (error) {
    console.error('Error in POST /api/coordinator/needs:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
