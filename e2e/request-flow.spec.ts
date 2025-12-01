import { test, expect } from '@playwright/test'

test.describe('Request Flow', () => {
  test('should complete full help request submission', async ({ page }) => {
    await page.goto('/')

    // Click request help button
    await page.click('text=Request Help')

    // Step 1: Location
    await page.selectOption('select[name="district_id"]', { index: 1 })
    await page.selectOption('select[name="ds_division_id"]', { index: 1 })
    await page.selectOption('select[name="gs_division_id"]', { index: 1 })
    await page.click('button:has-text("Next")')

    // Step 2: Contact
    await page.fill('input[name="display_name"]', 'Test Requester')
    await page.fill('input[name="phone"]', '+94771234567')
    await page.fill('textarea[name="address"]', '123 Test Street, Test City')
    await page.click('button:has-text("Next")')

    // Step 3: Situation
    await page.fill(
      'textarea[name="situation_description"]',
      'Our home was flooded and we need immediate assistance'
    )
    await page.click('button:has-text("Next")')

    // Step 4: Items needed
    await page.fill('input[name="item_food"]', '50')
    await page.fill('input[name="item_water"]', '100')
    await page.fill('input[name="item_medicine"]', '10')

    // Submit
    await page.click('button[type="submit"]')

    // Verify tracking code is displayed
    await expect(page.locator('text=Tracking Code')).toBeVisible({ timeout: 10000 })
    const trackingCode = await page.locator('[data-testid="tracking-code"]').textContent()
    expect(trackingCode).toMatch(/^[A-Z0-9]{8,}$/)
  })

  test('should track request status', async ({ page }) => {
    await page.goto('/')

    // Navigate to tracker
    await page.click('text=Track Request')

    // Enter tracking code (use a known test code or create one first)
    await page.fill('input[name="tracking_code"]', 'TEST1234')
    await page.click('button:has-text("Track")')

    // Verify status is displayed or error message for invalid code
    await expect(
      page.locator('text=Status').or(page.locator('text=not found'))
    ).toBeVisible({ timeout: 10000 })
  })

  test('should validate required fields in request form', async ({ page }) => {
    await page.goto('/')
    await page.click('text=Request Help')

    // Try to proceed without selecting location
    await page.click('button:has-text("Next")')

    // Verify validation error
    await expect(page.locator('text=required')).toBeVisible()
  })

  test('should allow copying tracking code', async ({ page }) => {
    // This test assumes a request was just submitted
    await page.goto('/')
    await page.click('text=Request Help')

    // Complete minimal form
    await page.selectOption('select[name="gs_division_id"]', { index: 1 })
    await page.fill('input[name="display_name"]', 'Test User')
    await page.fill('textarea[name="address"]', 'Test Address')
    await page.fill('textarea[name="situation_description"]', 'Test situation')
    await page.fill('input[name="item_food"]', '10')
    await page.click('button[type="submit"]')

    // Click copy button
    await page.click('button:has-text("Copy")')

    // Verify copy feedback
    await expect(page.locator('text=Copied')).toBeVisible({ timeout: 5000 })
  })
})
