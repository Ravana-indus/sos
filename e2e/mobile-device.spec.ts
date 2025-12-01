import { test, expect, devices } from '@playwright/test'

test.describe('Mobile Device Testing', () => {
  test.use({ ...devices['iPhone 13'] })

  test('should display mobile-optimized layout', async ({ page }) => {
    await page.goto('/')

    // Verify mobile viewport
    const viewport = page.viewportSize()
    expect(viewport?.width).toBeLessThan(768)

    // Verify bottom navigation is visible
    await expect(page.locator('[data-testid="bottom-navigation"]')).toBeVisible()

    // Verify mobile menu
    await expect(page.locator('[data-testid="mobile-menu"]')).toBeVisible()
  })

  test('should support touch gestures', async ({ page }) => {
    await page.goto('/')

    // Navigate to a list view
    await page.click('text=Donations')

    // Test swipe gesture on card
    const card = page.locator('[data-testid="donation-card"]').first()
    const box = await card.boundingBox()

    if (box) {
      // Swipe left
      await page.touchscreen.tap(box.x + box.width - 10, box.y + box.height / 2)
      await page.touchscreen.swipe(
        { x: box.x + box.width - 10, y: box.y + box.height / 2 },
        { x: box.x + 10, y: box.y + box.height / 2 }
      )

      // Verify swipe action revealed
      await expect(page.locator('[data-testid="swipe-action"]')).toBeVisible()
    }
  })

  test('should support pull-to-refresh', async ({ page }) => {
    await page.goto('/')

    // Scroll to top
    await page.evaluate(() => window.scrollTo(0, 0))

    // Simulate pull-to-refresh gesture
    await page.touchscreen.swipe({ x: 200, y: 100 }, { x: 200, y: 300 })

    // Verify refresh indicator
    await expect(page.locator('[data-testid="refresh-indicator"]')).toBeVisible({ timeout: 2000 })
  })

  test('should use native mobile inputs', async ({ page }) => {
    await page.goto('/')
    await page.click('text=Donate')

    // Verify tel input for phone
    const phoneInput = page.locator('input[name="donor_contact"]')
    await expect(phoneInput).toHaveAttribute('type', 'tel')

    // Verify number input for quantity
    const quantityInput = page.locator('input[name="quantity"]')
    await expect(quantityInput).toHaveAttribute('type', 'number')
  })

  test('should support camera capture for delivery proof', async ({ page }) => {
    await page.goto('/')

    // Navigate to upload proof
    await page.click('text=Upload Proof')

    // Verify file input accepts camera
    const fileInput = page.locator('input[type="file"]')
    const accept = await fileInput.getAttribute('accept')
    expect(accept).toContain('image/*')
  })

  test('should display large touch targets', async ({ page }) => {
    await page.goto('/')

    // Verify button sizes meet minimum touch target (44x44px)
    const buttons = page.locator('button')
    const count = await buttons.count()

    for (let i = 0; i < Math.min(count, 5); i++) {
      const button = buttons.nth(i)
      const box = await button.boundingBox()

      if (box) {
        expect(box.height).toBeGreaterThanOrEqual(44)
      }
    }
  })

  test('should use bottom sheet for forms', async ({ page }) => {
    await page.goto('/')
    await page.click('text=Donate')

    // Verify bottom sheet is displayed
    await expect(page.locator('[data-testid="bottom-sheet"]')).toBeVisible()

    // Verify can swipe down to dismiss
    const sheet = page.locator('[data-testid="bottom-sheet"]')
    const box = await sheet.boundingBox()

    if (box) {
      await page.touchscreen.swipe(
        { x: box.x + box.width / 2, y: box.y + 50 },
        { x: box.x + box.width / 2, y: box.y + box.height }
      )

      // Verify sheet dismissed
      await expect(sheet).not.toBeVisible({ timeout: 2000 })
    }
  })

  test('should display floating action button', async ({ page }) => {
    await page.goto('/')

    // Verify FAB is visible
    await expect(page.locator('[data-testid="fab"]')).toBeVisible()

    // Verify FAB is in thumb zone (bottom right)
    const fab = page.locator('[data-testid="fab"]')
    const box = await fab.boundingBox()
    const viewport = page.viewportSize()

    if (box && viewport) {
      expect(box.x + box.width).toBeGreaterThan(viewport.width * 0.7)
      expect(box.y + box.height).toBeGreaterThan(viewport.height * 0.7)
    }
  })
})

test.describe('Mobile Performance', () => {
  test.use({ ...devices['iPhone 13'] })

  test('should load quickly on mobile', async ({ page }) => {
    const startTime = Date.now()
    await page.goto('/')
    const loadTime = Date.now() - startTime

    // Should load within 3 seconds
    expect(loadTime).toBeLessThan(3000)
  })

  test('should lazy load images', async ({ page }) => {
    await page.goto('/')

    // Verify images have loading="lazy"
    const images = page.locator('img')
    const count = await images.count()

    for (let i = 0; i < Math.min(count, 5); i++) {
      const img = images.nth(i)
      const loading = await img.getAttribute('loading')
      expect(loading).toBe('lazy')
    }
  })
})
