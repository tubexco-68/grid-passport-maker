import { test, expect } from '@playwright/test'

test.describe('Sidebar configuration', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('opens sidebar on menu button click', async ({ page }) => {
    const menuBtn = page.locator('button[aria-label="Toggle menu"]')
    await menuBtn.click()

    await expect(page.getByText('Controls')).toBeVisible()
  })

  test('closes sidebar on overlay click', async ({ page }) => {
    const menuBtn = page.locator('button[aria-label="Toggle menu"]')
    await menuBtn.click()
    await expect(page.getByText('Controls')).toBeVisible()

    const overlay = page.locator('.fixed.inset-0.z-40')
    if (await overlay.isVisible()) {
      await overlay.click({ force: true })
    }
    await expect(page.getByText('Controls')).not.toBeVisible()
  })

  test('sidebar shows Passport Details section', async ({ page }) => {
    await page.locator('button[aria-label="Toggle menu"]').click()

    await expect(page.getByText('Passport Details')).toBeVisible()
    await expect(page.getByText('Country')).toBeVisible()
  })

  test('sidebar shows Paper Size section', async ({ page }) => {
    await page.locator('button[aria-label="Toggle menu"]').click()

    await expect(page.getByText('Paper Size')).toBeVisible()
    await expect(page.getByText('3x5 inches')).toBeVisible()
    await expect(page.getByText('4x6 inches')).toBeVisible()
  })

  test('sidebar shows Grid Layout section', async ({ page }) => {
    await page.locator('button[aria-label="Toggle menu"]').click()

    await expect(page.getByText('Grid Layout')).toBeVisible()
    await expect(page.getByText('Photos per Sheet')).toBeVisible()
  })

  test('sidebar shows AI Tools section', async ({ page }) => {
    await page.locator('button[aria-label="Toggle menu"]').click()

    await expect(page.getByText('AI Tools')).toBeVisible()
    await expect(page.getByText('Detect Faces')).toBeVisible()
    await expect(page.getByText('Check Compliance')).toBeVisible()
  })
})
