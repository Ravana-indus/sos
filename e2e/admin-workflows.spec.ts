import { test, expect } from '@playwright/test'

test.describe('Admin Workflows', () => {
  test.beforeEach(async ({ page }) => {
    // Login as admin
    await page.goto('/coordinator/login')
    await page.fill('input[name="email"]', process.env.TEST_ADMIN_EMAIL || 'admin@example.com')
    await page.fill('input[name="password"]', process.env.TEST_ADMIN_PASSWORD || 'adminpass123')
    await page.click('button[type="submit"]')

    // Wait for redirect
    await page.waitForURL('**/admin/dashboard', { timeout: 10000 })
  })

  test('should create a new coordinator', async ({ page }) => {
    await page.goto('/admin/coordinators')

    // Click create button
    await page.click('button:has-text("Add Coordinator")')

    // Fill form
    await page.fill('input[name="email"]', `test-coord-${Date.now()}@example.com`)
    await page.fill('input[name="name"]', 'Test Coordinator')
    await page.selectOption('select[name="role"]', 'coordinator')

    // Assign areas
    await page.click('button:has-text("Assign Areas")')
    await page.check('input[type="checkbox"]', { force: true })

    // Submit
    await page.click('button[type="submit"]')

    // Verify success
    await expect(page.locator('text=Coordinator created')).toBeVisible({ timeout: 10000 })
  })

  test('should deactivate a coordinator', async ({ page }) => {
    await page.goto('/admin/coordinators')

    // Find active coordinator
    const coordinator = page.locator('[data-status="active"]').first()
    await coordinator.click()

    // Deactivate
    await page.click('button:has-text("Deactivate")')

    // Confirm
    await page.click('button:has-text("Confirm")')

    // Verify status changed
    await expect(page.locator('text=inactive')).toBeVisible({ timeout: 10000 })
  })

  test('should view audit logs', async ({ page }) => {
    await page.goto('/admin/audit-logs')

    // Verify logs are displayed
    await expect(page.locator('[data-testid="audit-log"]')).toHaveCount(
      { min: 1 },
      { timeout: 10000 }
    )

    // Test filtering
    await page.click('button:has-text("Filter")')
    await page.selectOption('select[name="action"]', 'create')
    await page.click('button:has-text("Apply")')

    // Verify filtered results
    await expect(page.locator('text=create')).toBeVisible({ timeout: 10000 })
  })

  test('should export audit logs', async ({ page }) => {
    await page.goto('/admin/audit-logs')

    // Click export button
    const downloadPromise = page.waitForEvent('download')
    await page.click('button:has-text("Export")')

    // Verify download started
    const download = await downloadPromise
    expect(download.suggestedFilename()).toMatch(/audit-logs.*\.csv/)
  })

  test('should update coordinator areas', async ({ page }) => {
    await page.goto('/admin/coordinators')

    // Click on coordinator
    const coordinator = page.locator('[data-testid="coordinator"]').first()
    await coordinator.click()

    // Edit areas
    await page.click('button:has-text("Edit Areas")')

    // Add new area
    await page.check('input[type="checkbox"]', { force: true })

    // Save
    await page.click('button:has-text("Save")')

    // Verify success
    await expect(page.locator('text=Areas updated')).toBeVisible({ timeout: 10000 })
  })
})
