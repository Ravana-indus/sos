import { test, expect } from '@playwright/test'

test.describe('Coordinator Workflows', () => {
  test.beforeEach(async ({ page }) => {
    // Login as coordinator
    await page.goto('/coordinator/login')
    await page.fill('input[name="email"]', process.env.TEST_COORDINATOR_EMAIL || 'test@example.com')
    await page.fill('input[name="password"]', process.env.TEST_COORDINATOR_PASSWORD || 'testpass123')
    await page.click('button[type="submit"]')

    // Wait for redirect to dashboard
    await page.waitForURL('**/coordinator/dashboard', { timeout: 10000 })
  })

  test('should create a new need', async ({ page }) => {
    await page.goto('/coordinator/needs')

    // Click create button
    await page.click('button:has-text("Create Need")')

    // Fill form
    await page.selectOption('select[name="gs_division_id"]', { index: 1 })
    await page.fill('input[name="item_type"]', 'Food')
    await page.fill('input[name="quantity_needed"]', '200')
    await page.selectOption('select[name="priority"]', 'high')

    // Submit
    await page.click('button[type="submit"]')

    // Verify success
    await expect(page.locator('text=Need created successfully')).toBeVisible({
      timeout: 10000,
    })
  })

  test('should verify a donation', async ({ page }) => {
    await page.goto('/coordinator/donations')

    // Find pending donation
    const pendingDonation = page.locator('[data-status="pledged"]').first()
    await pendingDonation.click()

    // Approve donation
    await page.click('button:has-text("Approve")')

    // Verify status updated
    await expect(page.locator('text=approved')).toBeVisible({ timeout: 10000 })
  })

  test('should create a collection point', async ({ page }) => {
    await page.goto('/coordinator/collection-points')

    // Click create button
    await page.click('button:has-text("Add Collection Point")')

    // Fill form
    await page.fill('input[name="name"]', 'Test Collection Point')
    await page.fill('textarea[name="address"]', '456 Collection St')
    await page.fill('input[name="contact_info"]', '+94771234567')
    await page.fill('input[name="operating_hours"]', '8:00 AM - 6:00 PM')

    // Submit
    await page.click('button[type="submit"]')

    // Verify success
    await expect(page.locator('text=Collection point created')).toBeVisible({
      timeout: 10000,
    })
  })

  test('should update collection point stock', async ({ page }) => {
    await page.goto('/coordinator/collection-points')

    // Click on a collection point
    const collectionPoint = page.locator('[data-testid="collection-point"]').first()
    await collectionPoint.click()

    // Click manage stock
    await page.click('button:has-text("Manage Stock")')

    // Update stock
    await page.fill('input[name="quantity"]', '150')
    await page.click('button:has-text("Update")')

    // Verify success
    await expect(page.locator('text=Stock updated')).toBeVisible({ timeout: 10000 })
  })

  test('should create a dispatch', async ({ page }) => {
    await page.goto('/coordinator/dispatches')

    // Click create button
    await page.click('button:has-text("Create Dispatch")')

    // Fill form
    await page.selectOption('select[name="collection_point_id"]', { index: 1 })
    await page.selectOption('select[name="gs_division_id"]', { index: 1 })
    await page.fill('input[name="item_type"]', 'Food')
    await page.fill('input[name="quantity"]', '50')

    // Submit
    await page.click('button[type="submit"]')

    // Verify success
    await expect(page.locator('text=Dispatch created')).toBeVisible({ timeout: 10000 })
  })

  test('should update request status', async ({ page }) => {
    await page.goto('/coordinator/requests')

    // Click on a request
    const request = page.locator('[data-testid="request"]').first()
    await request.click()

    // Update status
    await page.selectOption('select[name="status"]', 'in-progress')
    await page.click('button:has-text("Update Status")')

    // Verify success
    await expect(page.locator('text=Status updated')).toBeVisible({ timeout: 10000 })
  })

  test('should add note to request', async ({ page }) => {
    await page.goto('/coordinator/requests')

    // Click on a request
    const request = page.locator('[data-testid="request"]').first()
    await request.click()

    // Add note
    await page.fill('textarea[name="note"]', 'Contacted the requester, will deliver tomorrow')
    await page.click('button:has-text("Add Note")')

    // Verify note appears
    await expect(
      page.locator('text=Contacted the requester, will deliver tomorrow')
    ).toBeVisible({ timeout: 10000 })
  })
})
