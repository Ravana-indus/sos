import { test, expect } from '@playwright/test'

test.describe('Donation Flow', () => {
  test('should complete full donation submission flow', async ({ page }) => {
    // Navigate to home page
    await page.goto('/')
    await expect(page).toHaveTitle(/Flood Relief/)

    // Click donate button or navigate to donation form
    await page.click('text=Donate')

    // Fill out donation form
    await page.fill('input[name="donor_name"]', 'Test Donor')
    await page.fill('input[name="donor_contact"]', '+94771234567')
    await page.fill('input[name="donor_organization"]', 'Test Organization')

    // Select GS Division
    await page.click('select[name="gs_division_id"]')
    await page.selectOption('select[name="gs_division_id"]', { index: 1 })

    // Select item type and quantity
    await page.fill('input[name="item_type"]', 'Food')
    await page.fill('input[name="quantity"]', '100')

    // Submit form
    await page.click('button[type="submit"]')

    // Verify success message
    await expect(page.locator('text=Donation submitted successfully')).toBeVisible({
      timeout: 10000,
    })
  })

  test('should validate required fields', async ({ page }) => {
    await page.goto('/')
    await page.click('text=Donate')

    // Try to submit without filling required fields
    await page.click('button[type="submit"]')

    // Verify validation errors appear
    await expect(page.locator('text=required')).toBeVisible()
  })

  test('should allow anonymous donations', async ({ page }) => {
    await page.goto('/')
    await page.click('text=Donate')

    // Fill with "Anonymous" as donor name
    await page.fill('input[name="donor_name"]', 'Anonymous')
    await page.fill('input[name="donor_contact"]', '+94771234567')
    await page.selectOption('select[name="gs_division_id"]', { index: 1 })
    await page.fill('input[name="item_type"]', 'Water')
    await page.fill('input[name="quantity"]', '50')

    await page.click('button[type="submit"]')

    await expect(page.locator('text=Donation submitted successfully')).toBeVisible({
      timeout: 10000,
    })
  })

  test('should upload delivery proof', async ({ page }) => {
    // This test assumes a donation already exists
    await page.goto('/')

    // Navigate to upload delivery proof section
    await page.click('text=Upload Proof')

    // Upload file
    const fileInput = page.locator('input[type="file"]')
    await fileInput.setInputFiles('e2e/fixtures/test-image.jpg')

    // Submit
    await page.click('button:has-text("Upload")')

    // Verify success
    await expect(page.locator('text=Proof uploaded successfully')).toBeVisible({
      timeout: 10000,
    })
  })
})
