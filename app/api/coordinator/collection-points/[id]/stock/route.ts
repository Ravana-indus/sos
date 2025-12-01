import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/route'
import { z } from 'zod'

const stockUpdateSchema = z.object({
  item_type: z.string().min(1).max(100),
  quantity: z.number().int().min(0),
})

/**
 * POST /api/coordinator/collection-points/[id]/stock
 * Update stock for a collection point (requires authentication)
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id: idParam } = await params
    const collectionPointId = parseInt(idParam)

    if (isNaN(collectionPointId)) {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 })
    }

    // Parse and validate request body
    const body = await request.json()
    const validation = stockUpdateSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.issues },
        { status: 400 }
      )
    }

    const { item_type, quantity } = validation.data

    // Check if stock record exists
    const { data: existingStock } = await supabase
      .from('collection_point_stock')
      .select('*')
      .eq('collection_point_id', collectionPointId)
      .eq('item_type', item_type)
      .single()

    let data, error

    if (existingStock) {
      // Update existing stock
      const result = await supabase
        .from('collection_point_stock')
        .update({
          quantity,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existingStock.id)
        .select()
        .single()

      data = result.data
      error = result.error
    } else {
      // Create new stock record
      const result = await supabase
        .from('collection_point_stock')
        .insert({
          collection_point_id: collectionPointId,
          item_type,
          quantity,
        })
        .select()
        .single()

      data = result.data
      error = result.error
    }

    if (error) {
      console.error('Error updating stock:', error)
      return NextResponse.json(
        { error: 'Failed to update stock' },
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
