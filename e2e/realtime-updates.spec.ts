import { test, expect } from '@playwright/test'

test.describe('Real-Time Updates', () => {
  test('should receive real-time donation updates', async ({ browser }) => {
    // Create two browser contexts to simulate multiple clients
    const context1 = await browser.newContext()
    const context2 = await browser.newContext()

    const page1 = await context1.newPage()
    const page2 = await context2.newPage()

    // Both pages navigate to dashboard
    await page1.goto('/')
    await page2.goto('/')

    // Get initial donation count on page2
    const initialCount = await page2.locator('[data-testid="donation-count"]').textContent()

    // Submit donation on page1
    await page1.click('text=Donate')
    await page1.fill('input[name="donor_name"]', 'Real-time Test')
    await page1.fill('input[name="donor_contact"]', '+94771234567')
    await page1.selectOption('select[name="gs_division_id"]', { index: 1 })
    await page1.fill('input[name="item_type"]', 'Food')
    await page1.fill('input[name="quantity"]', '100')
    await page1.click('button[type="submit"]')

    // Wait for success on page1
    await expect(page1.locator('text=Donation submitted successfully')).toBeVisible({
      timeout: 10000,
    })

    // Verify page2 receives update (count should increase)
    await expect(page2.locator('[data-testid="donation-count"]')).not.toHaveText(initialCount, {
      timeout: 5000,
    })

    await context1.close()
    await context2.close()
  })

  test('should receive real-time request updates', async ({ browser }) => {
    const context1 = await browser.newContext()
    const context2 = await browser.newContext()

    const page1 = await context1.newPage()
    const page2 = await context2.newPage()

    // Page2 watches requests
    await page2.goto('/')
    await page2.click('text=Requests')

    const initialCount = await page2.locator('[data-testid="request-count"]').textContent()

    // Page1 submits request
    await page1.goto('/')
    await page1.click('text=Request Help')
    await page1.selectOption('select[name="gs_division_id"]', { index: 1 })
    await page1.fill('input[name="display_name"]', 'Real-time Requester')
    await page1.fill('textarea[name="address"]', 'Test Address')
    await page1.fill('textarea[name="situation_description"]', 'Test situation')
    await page1.fill('input[name="item_food"]', '50')
    await page1.click('button[type="submit"]')

    // Verify page2 receives update
    await expect(page2.locator('[data-testid="request-count"]')).not.toHaveText(initialCount, {
      timeout: 5000,
    })

    await context1.close()
    await context2.close()
  })

  test('should receive real-time collection point stock updates', async ({ browser }) => {
    const context1 = await browser.newContext()
    const context2 = await browser.newContext()

    const page1 = await context1.newPage()
    const page2 = await context2.newPage()

    // Login coordinator on page1
    await page1.goto('/coordinator/login')
    await page1.fill('input[name="email"]', process.env.TEST_COORDINATOR_EMAIL || 'test@example.com')
    await page1.fill(
      'input[name="password"]',
      process.env.TEST_COORDINATOR_PASSWORD || 'testpass123'
    )
    await page1.click('button[type="submit"]')
    await page1.waitForURL('**/coordinator/dashboard')

    // Page2 views collection points
    await page2.goto('/')
    await page2.click('text=Collection Points')

    const initialStock = await page2
      .locator('[data-testid="collection-point-stock"]')
      .first()
      .textContent()

    // Page1 updates stock
    await page1.goto('/coordinator/collection-points')
    const collectionPoint = page1.locator('[data-testid="collection-point"]').first()
    await collectionPoint.click()
    await page1.click('button:has-text("Manage Stock")')
    await page1.fill('input[name="quantity"]', '999')
    await page1.click('button:has-text("Update")')

    // Verify page2 receives update
    await expect(page2.locator('[data-testid="collection-point-stock"]').first()).not.toHaveText(
      initialStock,
      { timeout: 5000 }
    )

    await context1.close()
    await context2.close()
  })

  test('should receive real-time dispatch status updates', async ({ browser }) => {
    const context1 = await browser.newContext()
    const context2 = await browser.newContext()

    const page1 = await context1.newPage()
    const page2 = await context2.newPage()

    // Login coordinator on page1
    await page1.goto('/coordinator/login')
    await page1.fill('input[name="email"]', process.env.TEST_COORDINATOR_EMAIL || 'test@example.com')
    await page1.fill(
      'input[name="password"]',
      process.env.TEST_COORDINATOR_PASSWORD || 'testpass123'
    )
    await page1.click('button[type="submit"]')

    // Page2 views dispatches
    await page2.goto('/')
    await page2.click('text=Dispatches')

    // Page1 creates dispatch
    await page1.goto('/coordinator/dispatches')
    await page1.click('button:has-text("Create Dispatch")')
    await page1.selectOption('select[name="collection_point_id"]', { index: 1 })
    await page1.selectOption('select[name="gs_division_id"]', { index: 1 })
    await page1.fill('input[name="item_type"]', 'Water')
    await page1.fill('input[name="quantity"]', '100')
    await page1.click('button[type="submit"]')

    // Verify page2 receives new dispatch
    await expect(page2.locator('text=Water')).toBeVisible({ timeout: 5000 })

    await context1.close()
    await context2.close()
  })
})
