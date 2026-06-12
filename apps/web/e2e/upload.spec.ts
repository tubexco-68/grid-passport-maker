import { test, expect } from '@playwright/test'
import { createTestImage } from './fixtures/test-image'
import path from 'path'

test.describe('File upload flow', () => {
  test('uploads a photo and shows it in the grid', async ({ page }) => {
    await page.goto('/')
    const filePath = createTestImage()
    const fileChooserPromise = page.waitForEvent('filechooser')

    await page.getByRole('button', { name: 'Add Photo' }).click()
    const fileChooser = await fileChooserPromise
    await fileChooser.setFiles(filePath)

    await expect(page.getByText(/1 photo loaded/)).toBeVisible()
    await expect(page.getByRole('button', { name: 'Export PDF' })).toBeEnabled()
  })

  test('uploads multiple photos', async ({ page }) => {
    await page.goto('/')
    const filePath = createTestImage()

    for (let i = 0; i < 3; i++) {
      const fileChooserPromise = page.waitForEvent('filechooser')
      await page.getByRole('button', { name: 'Add Photo' }).click()
      const fileChooser = await fileChooserPromise
      await fileChooser.setFiles(filePath)
    }

    await expect(page.getByText(/3 photos loaded/)).toBeVisible()
  })

  test('shows photo thumbnails in the bottom bar', async ({ page }) => {
    await page.goto('/')
    const filePath = createTestImage()

    const fileChooserPromise = page.waitForEvent('filechooser')
    await page.getByRole('button', { name: 'Add Photo' }).click()
    const fileChooser = await fileChooserPromise
    await fileChooser.setFiles(filePath)

    const thumbs = page.locator('.bg-white.border-t img')
    await expect(thumbs).toHaveCount(1)
  })
})
