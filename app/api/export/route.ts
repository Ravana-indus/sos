import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * Export API Route
 * GET /api/export
 * 
 * Query Parameters:
 * - format: 'csv' | 'json' (default: 'json')
 * - startDate: ISO date string (optional)
 * - endDate: ISO date string (optional)
 * - type: 'needs' | 'donations' | 'requests' | 'collection_points' | 'dispatches' | 'all' (default: 'all')
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const format = searchParams.get('format') || 'json'
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const type = searchParams.get('type') || 'all'

    // Validate format
    if (format !== 'csv' && format !== 'json') {
      return NextResponse.json(
        { error: 'Invalid format. Must be "csv" or "json"' },
        { status: 400 }
      )
    }

    // Validate type
    const validTypes = ['needs', 'donations', 'requests', 'collection_points', 'dispatches', 'all']
    if (!validTypes.includes(type)) {
      return NextResponse.json(
        { error: `Invalid type. Must be one of: ${validTypes.join(', ')}` },
        { status: 400 }
      )
    }

    const supabase = await createClient()
    const exportData: Record<string, any[]> = {}

    // Helper function to apply date filters
    const applyDateFilter = (query: any) => {
      if (startDate) {
        query = query.gte('created_at', startDate)
      }
      if (endDate) {
        query = query.lte('created_at', endDate)
      }
      return query
    }

    // Fetch needs
    if (type === 'needs' || type === 'all') {
      let needsQuery = supabase
        .from('needs')
        .select('*, gs_division:gs_divisions(name_en, name_si, name_ta, ds_division:ds_divisions(name_en, name_si, name_ta, district:districts(name_en, name_si, name_ta))), ds_division:ds_divisions(name_en, name_si, name_ta, district:districts(name_en, name_si, name_ta))')
        .order('created_at', { ascending: false })
      
      needsQuery = applyDateFilter(needsQuery)
      
      const { data: needs, error: needsError } = await needsQuery
      
      if (needsError) {
        console.error('Error fetching needs:', needsError)
        throw needsError
      }
      
      exportData.needs = needs || []
    }

    // Fetch donations
    if (type === 'donations' || type === 'all') {
      let donationsQuery = supabase
        .from('donations')
        .select('*, gs_division:gs_divisions(name_en, name_si, name_ta, ds_division:ds_divisions(name_en, name_si, name_ta, district:districts(name_en, name_si, name_ta))), collection_point:collection_points(name, address)')
        .order('created_at', { ascending: false })
      
      donationsQuery = applyDateFilter(donationsQuery)
      
      const { data: donations, error: donationsError } = await donationsQuery
      
      if (donationsError) {
        console.error('Error fetching donations:', donationsError)
        throw donationsError
      }
      
      exportData.donations = donations || []
    }

    // Fetch requests
    if (type === 'requests' || type === 'all') {
      let requestsQuery = supabase
        .from('requests')
        .select('*, gs_division:gs_divisions(name_en, name_si, name_ta, ds_division:ds_divisions(name_en, name_si, name_ta, district:districts(name_en, name_si, name_ta)))')
        .order('created_at', { ascending: false })
      
      requestsQuery = applyDateFilter(requestsQuery)
      
      const { data: requests, error: requestsError } = await requestsQuery
      
      if (requestsError) {
        console.error('Error fetching requests:', requestsError)
        throw requestsError
      }
      
      exportData.requests = requests || []
    }

    // Fetch collection points
    if (type === 'collection_points' || type === 'all') {
      let collectionPointsQuery = supabase
        .from('collection_points')
        .select('*')
        .order('created_at', { ascending: false })
      
      collectionPointsQuery = applyDateFilter(collectionPointsQuery)
      
      const { data: collectionPoints, error: collectionPointsError } = await collectionPointsQuery
      
      if (collectionPointsError) {
        console.error('Error fetching collection points:', collectionPointsError)
        throw collectionPointsError
      }
      
      exportData.collection_points = collectionPoints || []
      
      // Also fetch stock for collection points
      const { data: stock, error: stockError } = await supabase
        .from('collection_point_stock')
        .select('*')
        .order('updated_at', { ascending: false })
      
      if (stockError) {
        console.error('Error fetching stock:', stockError)
      } else {
        exportData.collection_point_stock = stock || []
      }
    }

    // Fetch dispatches
    if (type === 'dispatches' || type === 'all') {
      let dispatchesQuery = supabase
        .from('dispatches')
        .select('*, collection_point:collection_points(name, address), gs_division:gs_divisions(name_en, name_si, name_ta, ds_division:ds_divisions(name_en, name_si, name_ta, district:districts(name_en, name_si, name_ta)))')
        .order('created_at', { ascending: false })
      
      dispatchesQuery = applyDateFilter(dispatchesQuery)
      
      const { data: dispatches, error: dispatchesError } = await dispatchesQuery
      
      if (dispatchesError) {
        console.error('Error fetching dispatches:', dispatchesError)
        throw dispatchesError
      }
      
      exportData.dispatches = dispatches || []
    }

    // Generate response based on format
    if (format === 'json') {
      return NextResponse.json({
        exported_at: new Date().toISOString(),
        filters: {
          startDate: startDate || null,
          endDate: endDate || null,
          type,
        },
        data: exportData,
      })
    } else {
      // CSV format
      const csv = generateCSV(exportData)
      
      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="relief-data-export-${new Date().toISOString().split('T')[0]}.csv"`,
        },
      })
    }
  } catch (error) {
    console.error('Export error:', error)
    return NextResponse.json(
      { error: 'Failed to export data' },
      { status: 500 }
    )
  }
}

/**
 * Generate CSV from export data
 */
function generateCSV(exportData: Record<string, any[]>): string {
  const sections: string[] = []

  // Helper to escape CSV values
  const escapeCSV = (value: any): string => {
    if (value === null || value === undefined) return ''
    const str = String(value)
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`
    }
    return str
  }

  // Helper to flatten nested objects for CSV
  const flattenObject = (obj: any, prefix = ''): Record<string, any> => {
    const flattened: Record<string, any> = {}
    
    for (const key in obj) {
      const value = obj[key]
      const newKey = prefix ? `${prefix}_${key}` : key
      
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        Object.assign(flattened, flattenObject(value, newKey))
      } else if (Array.isArray(value)) {
        flattened[newKey] = JSON.stringify(value)
      } else {
        flattened[newKey] = value
      }
    }
    
    return flattened
  }

  // Generate CSV for each data type
  for (const [dataType, records] of Object.entries(exportData)) {
    if (records.length === 0) continue

    sections.push(`\n# ${dataType.toUpperCase()}\n`)
    
    // Flatten all records
    const flattenedRecords = records.map(record => flattenObject(record))
    
    // Get all unique keys
    const allKeys = new Set<string>()
    flattenedRecords.forEach(record => {
      Object.keys(record).forEach(key => allKeys.add(key))
    })
    
    const headers = Array.from(allKeys)
    
    // Write headers
    sections.push(headers.map(escapeCSV).join(','))
    
    // Write rows
    flattenedRecords.forEach(record => {
      const row = headers.map(header => escapeCSV(record[header]))
      sections.push(row.join(','))
    })
    
    sections.push('') // Empty line between sections
  }

  return sections.join('\n')
}
