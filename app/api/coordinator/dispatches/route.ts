import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/route'
import { getDispatches, createDispatch } from '@/lib/db/dispatches'
import { z } from 'zod'

const createDispatchSchema = z.object({
  collection_point_id: z.number().int().positive(),
  gs_division_id: z.number().int().positive(),
  item_type: z.string().min(1).max(100),
  quantity: z.number().int().positive(),
})

/**
 * GET /api/coordinator/dispatches
 * Get dispatches with optional filtering
 */
export async function GET(request: NextRequest) {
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

    // Get query parameters
    const searchParams = request.nextUrl.searchParams
    const collection_point_id = searchParams.get('collection_point_id')
    const gs_division_id = searchParams.get('gs_division_id')
    const status = searchParams.get('status')
    const page = searchParams.get('page')
    const pageSize = searchParams.get('pageSize')

    // Build filters
    const filters: Record<string, string | number> = {}
    if (collection_point_id) filters.collection_point_id = parseInt(collection_point_id)
    if (gs_division_id) filters.gs_division_id = parseInt(gs_division_id)
    if (status) filters.status = status

    // Build pagination
    const pagination: Record<string, number> = {}
    if (page) pagination.page = parseInt(page)
    if (pageSize) pagination.pageSize = parseInt(pageSize)

    const result = await getDispatches(filters, pagination)

    return NextResponse.json(result)
  } catch (error) {
    console.error('Error in GET /api/coordinator/dispatches:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dispatches' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/coordinator/dispatches
 * Create a new dispatch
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
    const validationResult = createDispatchSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validationResult.error.issues },
        { status: 400 }
      )
    }

    const dispatchData = validationResult.data

    // Create dispatch
    const dispatch = await createDispatch({
      ...dispatchData,
      created_by: user.id,
    })

    return NextResponse.json(dispatch, { status: 201 })
  } catch (error: unknown) {
    console.error('Error in POST /api/coordinator/dispatches:', error)
    
    // Handle specific errors
    if (error instanceof Error && error.message?.includes('Insufficient stock')) {
      return NextResponse.json(
        { error: 'Insufficient stock at collection point' },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to create dispatch' },
      { status: 500 }
    )
  }
}
