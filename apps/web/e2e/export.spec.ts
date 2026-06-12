import { test, expect } from '@playwright/test'
import { createTestImage } from './fixtures/test-image'

test.describe('Export flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')

    const filePath = createTestImage()
    const fileChooserPromise = page.waitForEvent('filechooser')
    await page.getByRole('button', { name: 'Add Photo' }).click()
    const fileChooser = await fileChooserPromise
    await fileChooser.setFiles(filePath)
  })

  test('opens export modal with photo loaded', async ({ page }) => {
    await page.getByRole('button', { name: 'Export PDF' }).click()

    await expect(page.getByText('Export Passport Grid')).toBeVisible()
  })

  test('export modal has PNG and JPG options', async ({ page }) => {
    await page.getByRole('button', { name: 'Export PDF' }).click()

    await expect(page.getByText('Export PNG')).toBeVisible()
    await expect(page.getByText('Export JPG')).toBeVisible()
  })

  test('closes export modal on X button', async ({ page }) => {
    await page.getByRole('button', { name: 'Export PDF' }).click()
    await expect(page.getByText('Export Passport Grid')).toBeVisible()

    await page.getByRole('button', { name: 'Close' }).click()
    await expect(page.getByText('Export Passport Grid')).not.toBeVisible()
  })
})
