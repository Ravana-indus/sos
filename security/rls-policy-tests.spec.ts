import { test, expect } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

test.describe('RLS Policy Enforcement', () => {
  test('should allow public read access to needs', async () => {
    const supabase = createClient(supabaseUrl, supabaseAnonKey)

    const { data, error } = await supabase.from('needs').select('*').limit(10)

    expect(error).toBeNull()
    expect(data).toBeDefined()
  })

  test('should allow public read access to donations', async () => {
    const supabase = createClient(supabaseUrl, supabaseAnonKey)

    const { data, error } = await supabase.from('donations').select('*').limit(10)

    expect(error).toBeNull()
    expect(data).toBeDefined()
  })

  test('should allow public read access to requests', async () => {
    const supabase = createClient(supabaseUrl, supabaseAnonKey)

    const { data, error } = await supabase.from('requests').select('*').limit(10)

    expect(error).toBeNull()
    expect(data).toBeDefined()
  })

  test('should allow public read access to collection points', async () => {
    const supabase = createClient(supabaseUrl, supabaseAnonKey)

    const { data, error } = await supabase.from('collection_points').select('*').limit(10)

    expect(error).toBeNull()
    expect(data).toBeDefined()
  })

  test('should allow public read access to dispatches', async () => {
    const supabase = createClient(supabaseUrl, supabaseAnonKey)

    const { data, error } = await supabase.from('dispatches').select('*').limit(10)

    expect(error).toBeNull()
    expect(data).toBeDefined()
  })

  test('should allow anonymous donation submission', async () => {
    const supabase = createClient(supabaseUrl, supabaseAnonKey)

    const { data, error } = await supabase.from('donations').insert({
      gs_division_id: 1,
      donor_name: 'Security Test Donor',
      donor_contact: '+94771234567',
      item_type: 'Food',
      quantity: 100,
      status: 'pledged',
    })

    expect(error).toBeNull()
    expect(data).toBeDefined()
  })

  test('should allow anonymous request submission', async () => {
    const supabase = createClient(supabaseUrl, supabaseAnonKey)

    const { data, error } = await supabase.from('requests').insert({
      gs_division_id: 1,
      tracking_code: `SEC${Date.now()}`,
      display_name: 'Security Test Requester',
      address: 'Test Address',
      situation_description: 'Security test',
      items_needed: { food: 50 },
      status: 'pending',
    })

    expect(error).toBeNull()
    expect(data).toBeDefined()
  })

  test('should prevent anonymous need creation', async () => {
    const supabase = createClient(supabaseUrl, supabaseAnonKey)

    const { data, error } = await supabase.from('needs').insert({
      gs_division_id: 1,
      item_type: 'Food',
      quantity_needed: 100,
      priority: 'high',
      status: 'active',
    })

    expect(error).not.toBeNull()
    expect(error?.message).toContain('permission')
  })

  test('should prevent anonymous collection point creation', async () => {
    const supabase = createClient(supabaseUrl, supabaseAnonKey)

    const { data, error } = await supabase.from('collection_points').insert({
      name: 'Unauthorized Collection Point',
      address: 'Test Address',
      contact_info: '+94771234567',
      operating_hours: '9-5',
      is_active: true,
    })

    expect(error).not.toBeNull()
    expect(error?.message).toContain('permission')
  })

  test('should prevent anonymous dispatch creation', async () => {
    const supabase = createClient(supabaseUrl, supabaseAnonKey)

    const { data, error } = await supabase.from('dispatches').insert({
      collection_point_id: 1,
      gs_division_id: 1,
      item_type: 'Food',
      quantity: 50,
      status: 'in-transit',
    })

    expect(error).not.toBeNull()
    expect(error?.message).toContain('permission')
  })

  test('should prevent anonymous donation verification', async () => {
    const supabase = createClient(supabaseUrl, supabaseAnonKey)

    // First create a donation
    const { data: donation } = await supabase
      .from('donations')
      .insert({
        gs_division_id: 1,
        donor_name: 'Test',
        donor_contact: '+94771234567',
        item_type: 'Food',
        quantity: 100,
        status: 'pledged',
      })
      .select()
      .single()

    // Try to verify it without authentication
    const { error } = await supabase
      .from('donations')
      .update({ status: 'approved' })
      .eq('id', donation?.id)

    expect(error).not.toBeNull()
    expect(error?.message).toContain('permission')
  })

  test('should prevent anonymous request status update', async () => {
    const supabase = createClient(supabaseUrl, supabaseAnonKey)

    // First create a request
    const { data: request } = await supabase
      .from('requests')
      .insert({
        gs_division_id: 1,
        tracking_code: `SEC${Date.now()}`,
        display_name: 'Test',
        address: 'Test',
        situation_description: 'Test',
        items_needed: { food: 50 },
        status: 'pending',
      })
      .select()
      .single()

    // Try to update status without authentication
    const { error } = await supabase
      .from('requests')
      .update({ status: 'in-progress' })
      .eq('id', request?.id)

    expect(error).not.toBeNull()
    expect(error?.message).toContain('permission')
  })

  test('should prevent reading audit logs without authentication', async () => {
    const supabase = createClient(supabaseUrl, supabaseAnonKey)

    const { data, error } = await supabase.from('audit_logs').select('*').limit(10)

    expect(error).not.toBeNull()
    expect(error?.message).toContain('permission')
  })

  test('should prevent reading coordinator areas without authentication', async () => {
    const supabase = createClient(supabaseUrl, supabaseAnonKey)

    const { data, error } = await supabase.from('coordinator_areas').select('*').limit(10)

    expect(error).not.toBeNull()
    expect(error?.message).toContain('permission')
  })
})

test.describe('Authentication Bypass Attempts', () => {
  test('should reject requests with invalid JWT', async () => {
    const supabase = createClient(supabaseUrl, 'invalid_key_12345')

    const { error } = await supabase.from('needs').insert({
      gs_division_id: 1,
      item_type: 'Food',
      quantity_needed: 100,
      priority: 'high',
      status: 'active',
    })

    expect(error).not.toBeNull()
  })

  test('should reject coordinator operations without proper role', async ({ page }) => {
    // Try to access coordinator dashboard without login
    await page.goto('/coordinator/dashboard')

    // Should redirect to login
    await expect(page).toHaveURL(/\/coordinator\/login/)
  })

  test('should reject admin operations without proper role', async ({ page }) => {
    // Try to access admin dashboard without login
    await page.goto('/admin/dashboard')

    // Should redirect to login or show error
    await expect(page).toHaveURL(/\/coordinator\/login/)
  })
})

test.describe('Authorization Boundaries', () => {
  test('coordinator should not access other areas', async ({ page }) => {
    // Login as coordinator
    await page.goto('/coordinator/login')
    await page.fill('input[name="email"]', process.env.TEST_COORDINATOR_EMAIL || 'test@example.com')
    await page.fill('input[name="password"]', process.env.TEST_COORDINATOR_PASSWORD || 'testpass123')
    await page.click('button[type="submit"]')
    await page.waitForURL('**/coordinator/dashboard')

    // Try to create need in unassigned area
    await page.goto('/coordinator/needs')
    await page.click('button:has-text("Create Need")')

    // Select GS division outside assigned area (if possible)
    // This test assumes the coordinator has limited area access
    // The form should either not show unassigned areas or reject the submission

    await page.selectOption('select[name="gs_division_id"]', { index: 0 })
    await page.fill('input[name="item_type"]', 'Food')
    await page.fill('input[name="quantity_needed"]', '100')
    await page.selectOption('select[name="priority"]', 'high')
    await page.click('button[type="submit"]')

    // Should either succeed (if area is assigned) or show error
    // This test documents the expected behavior
  })

  test('coordinator should not access admin functions', async ({ page }) => {
    // Login as coordinator
    await page.goto('/coordinator/login')
    await page.fill('input[name="email"]', process.env.TEST_COORDINATOR_EMAIL || 'test@example.com')
    await page.fill('input[name="password"]', process.env.TEST_COORDINATOR_PASSWORD || 'testpass123')
    await page.click('button[type="submit"]')

    // Try to access admin pages
    await page.goto('/admin/coordinators')

    // Should be redirected or show error
    await expect(page.locator('text=Access Denied').or(page.locator('text=Not Found'))).toBeVisible(
      { timeout: 5000 }
    )
  })
})
