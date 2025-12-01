import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/route'
import { verifyDonation } from '@/lib/db/donations'

/**
 * PATCH /api/coordinator/donations/[id]
 * Verify (approve or reject) a donation
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    
    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { id: idParam } = await params
    const donationId = parseInt(idParam)
    if (isNaN(donationId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid donation ID' },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { status, rejection_reason } = body

    // Validate status
    if (!['approved', 'rejected'].includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Invalid status. Must be "approved" or "rejected"' },
        { status: 400 }
      )
    }

    // Require rejection reason for rejected donations
    if (status === 'rejected' && !rejection_reason?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Rejection reason is required' },
        { status: 400 }
      )
    }

    // Get the donation to check authorization
    const { data: donation, error: fetchError } = await supabase
      .from('donations')
      .select('*, gs_division:gs_divisions(*, ds_division:ds_divisions(*, district:districts(*))), collection_point:collection_points(*)')
      .eq('id', donationId)
      .single()

    if (fetchError || !donation) {
      return NextResponse.json(
        { success: false, error: 'Donation not found' },
        { status: 404 }
      )
    }

    // Check area-based authorization
    const { data: coordinatorAreas, error: areasError } = await supabase
      .from('coordinator_areas')
      .select('*')
      .eq('user_id', user.id)

    if (areasError || !coordinatorAreas || coordinatorAreas.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No assigned areas found' },
        { status: 403 }
      )
    }

    // Check if coordinator has access to this donation's area
    let hasAccess = false
    
    if (donation.gs_division_id) {
      // Check GS division access
      const gsDivision = donation.gs_division
      hasAccess = coordinatorAreas.some(
        (area) =>
          area.gs_division_id === donation.gs_division_id ||
          area.ds_division_id === gsDivision?.ds_division_id ||
          area.district_id === gsDivision?.ds_division?.district_id
      )
    } else if (donation.collection_point_id) {
      // For collection points, we need to check the collection point's location
      // For now, allow all coordinators to verify collection point donations
      // In production, you'd want to check the collection point's geographic area
      hasAccess = true
    }

    if (!hasAccess) {
      return NextResponse.json(
        { success: false, error: 'You do not have access to verify donations in this area' },
        { status: 403 }
      )
    }

    // Verify the donation
    const verifiedDonation = await verifyDonation(donationId, status, user.id)

    // If rejected, store the rejection reason
    if (status === 'rejected' && rejection_reason) {
      const { error: updateError } = await supabase
        .from('donations')
        .update({ rejection_reason: rejection_reason.trim() })
        .eq('id', donationId)

      if (updateError) {
        console.error('Error updating rejection reason:', updateError)
      }
    }

    return NextResponse.json({
      success: true,
      data: verifiedDonation,
      message: `Donation ${status} successfully`,
    })
  } catch (error) {
    console.error('Error verifying donation:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to verify donation' },
      { status: 500 }
    )
  }
}
