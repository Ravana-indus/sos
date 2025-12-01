import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/route'
import { getRequestById, updateRequest, closeRequest } from '@/lib/db/requests'
import { ZodError, z } from 'zod'

// Validation schema for request updates
const updateRequestSchema = z.object({
  status: z.enum(['pending', 'in-progress', 'fulfilled', 'closed']).optional(),
  assigned_to: z.string().uuid().optional(),
  closure_reason: z.string().optional(),
})

/**
 * GET /api/coordinator/requests/[id]
 * Get a single request by ID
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
    
    // Get request
    const helpRequest = await getRequestById(requestId)
    
    if (!helpRequest) {
      return NextResponse.json(
        {
          success: false,
          error: 'Request not found',
        },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      success: true,
      data: helpRequest,
    })
  } catch (error) {
    console.error('Error fetching request:', error)
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch request',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/coordinator/requests/[id]
 * Update a request (status, assignment, etc.)
 */
export async function PATCH(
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
    const validatedData = updateRequestSchema.parse(body)
    
    // If closing request, validate closure reason
    if (validatedData.status === 'closed') {
      if (!validatedData.closure_reason || validatedData.closure_reason.trim() === '') {
        return NextResponse.json(
          {
            success: false,
            error: 'Validation error',
            message: 'Closure reason is required when closing a request',
          },
          { status: 400 }
        )
      }
      
      // Use closeRequest function to ensure validation
      const updated = await closeRequest(requestId, validatedData.closure_reason)
      
      return NextResponse.json({
        success: true,
        data: updated,
        message: 'Request closed successfully',
      })
    }
    
    // Update request
    const updated = await updateRequest(requestId, validatedData)
    
    return NextResponse.json({
      success: true,
      data: updated,
      message: 'Request updated successfully',
    })
  } catch (error) {
    console.error('Error updating request:', error)
    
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
        error: 'Failed to update request',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
