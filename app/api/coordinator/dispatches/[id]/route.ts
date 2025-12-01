import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/route'
import { getDispatchById, markDispatchDelivered } from '@/lib/db/dispatches'

/**
 * GET /api/coordinator/dispatches/[id]
 * Get a single dispatch by ID
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: idParam } = await params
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

    const id = parseInt(idParam)
    if (isNaN(id)) {
      return NextResponse.json({ error: 'Invalid dispatch ID' }, { status: 400 })
    }

    const dispatch = await getDispatchById(id)

    if (!dispatch) {
      return NextResponse.json({ error: 'Dispatch not found' }, { status: 404 })
    }

    return NextResponse.json(dispatch)
  } catch (error) {
    console.error('Error in GET /api/coordinator/dispatches/[id]:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dispatch' },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/coordinator/dispatches/[id]
 * Update dispatch status (mark as delivered)
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: idParam } = await params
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

    const id = parseInt(idParam)
    if (isNaN(id)) {
      return NextResponse.json({ error: 'Invalid dispatch ID' }, { status: 400 })
    }

    const body = await request.json()
    const { action } = body

    if (action === 'mark_delivered') {
      const dispatch = await markDispatchDelivered(id, user.id)
      return NextResponse.json(dispatch)
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Error in PATCH /api/coordinator/dispatches/[id]:', error)
    return NextResponse.json(
      { error: 'Failed to update dispatch' },
      { status: 500 }
    )
  }
}
