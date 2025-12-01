import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/route'
import { collectionPointSchema } from '@/lib/validations/schemas'

/**
 * GET /api/coordinator/collection-points
 * Get all collection points (requires authentication)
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
    const isActive = searchParams.get('is_active')

    // Build query
    let query = supabase
      .from('collection_points')
      .select('*, collection_point_stock(*)')
      .order('name')

    // Filter by active status if provided
    if (isActive !== null) {
      query = query.eq('is_active', isActive === 'true')
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching collection points:', error)
      return NextResponse.json(
        { error: 'Failed to fetch collection points' },
        { status: 500 }
      )
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/coordinator/collection-points
 * Create a new collection point (requires authentication)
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
    const validation = collectionPointSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.issues },
        { status: 400 }
      )
    }

    const collectionPointData = validation.data

    // Create collection point
    const { data, error } = await supabase
      .from('collection_points')
      .insert({
        ...collectionPointData,
        created_by: user.id,
        is_active: true,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating collection point:', error)
      return NextResponse.json(
        { error: 'Failed to create collection point' },
        { status: 500 }
      )
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
