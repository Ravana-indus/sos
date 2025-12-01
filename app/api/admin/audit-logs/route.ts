import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/route'
import { getAuditLogs, exportAuditLogs } from '@/lib/db/coordinators'

/**
 * GET /api/admin/audit-logs
 * Get audit logs with optional filters
 */
export async function GET(request: NextRequest) {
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

    const searchParams = request.nextUrl.searchParams
    const filters = {
      user_id: searchParams.get('user_id') || undefined,
      table_name: searchParams.get('table_name') || undefined,
      action: searchParams.get('action') || undefined,
      start_date: searchParams.get('start_date') || undefined,
      end_date: searchParams.get('end_date') || undefined,
      limit: searchParams.get('limit')
        ? parseInt(searchParams.get('limit')!)
        : 50,
      offset: searchParams.get('offset')
        ? parseInt(searchParams.get('offset')!)
        : 0,
    }

    const format = searchParams.get('format')

    if (format === 'csv') {
      // Export as CSV
      const csv = await exportAuditLogs(filters)

      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="audit-logs-${new Date().toISOString()}.csv"`,
        },
      })
    }

    // Return JSON
    const result = await getAuditLogs(filters)

    return NextResponse.json({
      logs: result.data,
      count: result.count,
      limit: filters.limit,
      offset: filters.offset,
    })
  } catch (error) {
    console.error('Error in GET /api/admin/audit-logs:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
