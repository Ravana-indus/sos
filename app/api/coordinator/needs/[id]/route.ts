import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/route'
import { z } from 'zod'
import { 
  formatErrorResponse, 
  getErrorStatusCode, 
  logError,
  AppError,
  ErrorType
} from '@/lib/utils/error-handling'

const needUpdateSchema = z.object({
  gs_division_id: z.number().nullable().optional(),
  ds_division_id: z.number().nullable().optional(),
  item_type: z.string().min(1).max(100).optional(),
  quantity_needed: z.number().int().positive().optional(),
  priority: z.enum(['high', 'medium', 'low']).optional(),
  status: z.enum(['active', 'fulfilled', 'closed']).optional(),
  expected_version: z.string().optional(), // For optimistic locking
})

/**
 * PUT /api/coordinator/needs/[id]
 * Update a need
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { id } = await params
    const needId = parseInt(id)

    if (isNaN(needId)) {
      return NextResponse.json({ error: 'Invalid need ID' }, { status: 400 })
    }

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
    const validationResult = needUpdateSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Invalid request data', details: validationResult.error },
        { status: 400 }
      )
    }

    const data = validationResult.data

    // Get the existing need
    const { data: existingNeed, error: fetchError } = await supabase
      .from('needs')
      .select('*, gs_division:gs_divisions(ds_division_id, ds_division:ds_divisions(district_id)), ds_division:ds_divisions(district_id)')
      .eq('id', needId)
      .single()

    if (fetchError || !existingNeed) {
      return NextResponse.json({ error: 'Need not found' }, { status: 404 })
    }

    // Verify coordinator has access to this need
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

    // Check if coordinator has access to the need's location
    let hasAccess = false

    if (existingNeed.gs_division_id) {
      hasAccess = assignedAreas.some(
        (area) =>
          area.gs_division_id === existingNeed.gs_division_id ||
          area.ds_division_id === existingNeed.gs_division?.ds_division_id ||
          area.district_id === existingNeed.gs_division?.ds_division?.district_id
      )
    } else if (existingNeed.ds_division_id) {
      hasAccess = assignedAreas.some(
        (area) =>
          area.ds_division_id === existingNeed.ds_division_id ||
          area.district_id === existingNeed.ds_division?.district_id
      )
    }

    if (!hasAccess) {
      return NextResponse.json(
        { error: 'You do not have access to update this need' },
        { status: 403 }
      )
    }

    // If location is being changed, verify access to new location
    if (data.gs_division_id || data.ds_division_id) {
      let hasNewLocationAccess = false

      if (data.gs_division_id) {
        hasNewLocationAccess = assignedAreas.some(
          (area) => area.gs_division_id === data.gs_division_id
        )

        if (!hasNewLocationAccess) {
          const { data: gsDivision } = await supabase
            .from('gs_divisions')
            .select('ds_division_id, ds_division:ds_divisions(district_id)')
            .eq('id', data.gs_division_id)
            .single()

          if (gsDivision) {
            const dsDivisionData = Array.isArray(gsDivision.ds_division) 
              ? gsDivision.ds_division[0] 
              : gsDivision.ds_division
            hasNewLocationAccess = assignedAreas.some(
              (area) =>
                area.ds_division_id === gsDivision.ds_division_id ||
                area.district_id === dsDivisionData?.district_id
            )
          }
        }
      } else if (data.ds_division_id) {
        hasNewLocationAccess = assignedAreas.some(
          (area) => area.ds_division_id === data.ds_division_id
        )

        if (!hasNewLocationAccess) {
          const { data: dsDivision } = await supabase
            .from('ds_divisions')
            .select('district_id')
            .eq('id', data.ds_division_id)
            .single()

          if (dsDivision && 'district_id' in dsDivision) {
            hasNewLocationAccess = assignedAreas.some(
              (area) => area.district_id === dsDivision.district_id
            )
          }
        }
      }

      if (!hasNewLocationAccess) {
        return NextResponse.json(
          { error: 'You do not have access to the new location' },
          { status: 403 }
        )
      }
    }

    // Check for concurrent update (optimistic locking)
    if (data.expected_version && existingNeed.updated_at !== data.expected_version) {
      throw new AppError(
        'This record has been modified by another user. Please refresh and try again.',
        ErrorType.DATABASE,
        409,
        {
          expectedVersion: data.expected_version,
          currentVersion: existingNeed.updated_at,
        }
      )
    }

    // Remove expected_version from update data
    const { expected_version, ...updateData } = data

    // Update the need
    const { data: updatedNeed, error: updateError } = await supabase
      .from('needs')
      .update({
        ...updateData,
        updated_at: new Date().toISOString(),
      })
      .eq('id', needId)
      .select(
        '*, gs_division:gs_divisions(*, ds_division:ds_divisions(*, district:districts(*))), ds_division:ds_divisions(*, district:districts(*))'
      )
      .single()

    if (updateError) {
      throw new AppError(
        'Failed to update need',
        ErrorType.DATABASE,
        500,
        { updateError }
      )
    }

    return NextResponse.json({ 
      success: true,
      data: updatedNeed 
    })
  } catch (error) {
    // Log error with context
    logError(error, {
      component: 'NeedsAPI',
      action: 'PUT',
      metadata: { needId: (await params).id }
    })
    
    // Format error response
    const errorResponse = formatErrorResponse(error)
    const statusCode = getErrorStatusCode(error)
    
    return NextResponse.json(errorResponse, { status: statusCode })
  }
}

/**
 * DELETE /api/coordinator/needs/[id]
 * Delete a need
 */
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { id } = await params
    const needId = parseInt(id)

    if (isNaN(needId)) {
      return NextResponse.json({ error: 'Invalid need ID' }, { status: 400 })
    }

    // Check authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get the existing need
    const { data: existingNeed, error: fetchError } = await supabase
      .from('needs')
      .select('*, gs_division:gs_divisions(ds_division_id, ds_division:ds_divisions(district_id)), ds_division:ds_divisions(district_id)')
      .eq('id', needId)
      .single()

    if (fetchError || !existingNeed) {
      return NextResponse.json({ error: 'Need not found' }, { status: 404 })
    }

    // Verify coordinator has access to this need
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

    // Check if coordinator has access to the need's location
    let hasAccess = false

    if (existingNeed.gs_division_id) {
      hasAccess = assignedAreas.some(
        (area) =>
          area.gs_division_id === existingNeed.gs_division_id ||
          area.ds_division_id === existingNeed.gs_division?.ds_division_id ||
          area.district_id === existingNeed.gs_division?.ds_division?.district_id
      )
    } else if (existingNeed.ds_division_id) {
      hasAccess = assignedAreas.some(
        (area) =>
          area.ds_division_id === existingNeed.ds_division_id ||
          area.district_id === existingNeed.ds_division?.district_id
      )
    }

    if (!hasAccess) {
      return NextResponse.json(
        { error: 'You do not have access to delete this need' },
        { status: 403 }
      )
    }

    // Delete the need
    const { error: deleteError } = await supabase
      .from('needs')
      .delete()
      .eq('id', needId)

    if (deleteError) {
      console.error('Error deleting need:', deleteError)
      return NextResponse.json(
        { error: 'Failed to delete need' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error in DELETE /api/coordinator/needs/[id]:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
