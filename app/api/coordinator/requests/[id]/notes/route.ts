import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/route'
import { ZodError, z } from 'zod'

// Validation schema for notes
const noteSchema = z.object({
  content: z.string().min(1).max(2000),
})

/**
 * GET /api/coordinator/requests/[id]/notes
 * Get notes for a request
 */
export async function GET(
  _request: NextRequest,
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
      return NextResponse.json(
        {
          success: false,
          error: 'Unauthorized',
          message: 'Authentication required',
        },
        { status: 401 }
      )
    }
    
    const { id } = await params
    const requestId = parseInt(id)
    
    if (isNaN(requestId)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid request ID',
        },
        { status: 400 }
      )
    }
    
    // Get notes for request
    const { data: notes, error } = await supabase
      .from('request_notes')
      .select('*')
      .eq('request_id', requestId)
      .order('created_at', { ascending: false })
    
    if (error) {
      throw error
    }
    
    return NextResponse.json({
      success: true,
      data: notes || [],
    })
  } catch (error) {
    console.error('Error fetching notes:', error)
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch notes',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

/**
 * POST /api/coordinator/requests/[id]/notes
 * Add a note to a request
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
      return NextResponse.json(
        {
          success: false,
          error: 'Unauthorized',
          message: 'Authentication required',
        },
        { status: 401 }
      )
    }
    
    const { id } = await params
    const requestId = parseInt(id)
    
    if (isNaN(requestId)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid request ID',
        },
        { status: 400 }
      )
    }
    
    const body = await request.json()
    
    // Validate input
    const validatedData = noteSchema.parse(body)
    
    // Create note with coordinator ID and timestamp
    const { data: note, error } = await supabase
      .from('request_notes')
      .insert({
        request_id: requestId,
        content: validatedData.content,
        coordinator_id: user.id,
      })
      .select()
      .single()
    
    if (error) {
      throw error
    }
    
    return NextResponse.json(
      {
        success: true,
        data: note,
        message: 'Note added successfully',
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error adding note:', error)
    
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation error',
          details: error.issues,
        },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to add note',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
