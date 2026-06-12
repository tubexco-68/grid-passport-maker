import { test, expect } from '@playwright/test'

test.describe('Camera capture flow', () => {
  test('opens camera modal on Camera button click', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Camera' }).click()

    await expect(page.getByText('Take Passport Photo')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Capture' })).toBeVisible()
  })

  test('shows flip camera button', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Camera' }).click()

    const flipBtn = page.locator('button[title="Flip camera"]')
    await expect(flipBtn).toBeVisible()
  })

  test('closes camera modal on X button', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Camera' }).click()
    await expect(page.getByText('Take Passport Photo')).toBeVisible()

    await page.locator('button svg path[d="M6 18L18 6M6 6l12 12"]').first().click()
    await expect(page.getByText('Take Passport Photo')).not.toBeVisible()
  })

  test('shows camera denied state', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'mediaDevices', {
        value: {
          getUserMedia: () => Promise.reject(
            Object.assign(new Error('Permission denied'), { name: 'NotAllowedError' })
          ),
        },
        configurable: true,
        writable: true,
      })
    })

    await page.goto('/')
    await page.getByRole('button', { name: 'Camera' }).click()

    await expect(page.getByText('Camera Access Denied')).toBeVisible()
  })

  test('shows camera not found state', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'mediaDevices', {
        value: {
          getUserMedia: () => Promise.reject(
            Object.assign(new Error('No camera'), { name: 'NotFoundError' })
          ),
        },
        configurable: true,
        writable: true,
      })
    })

    await page.goto('/')
    await page.getByRole('button', { name: 'Camera' }).click()

    await expect(page.getByText('Camera Error')).toBeVisible()
  })

  test('retry button appears after camera error', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'mediaDevices', {
        value: {
          getUserMedia: () => Promise.reject(
            Object.assign(new Error('No camera'), { name: 'NotFoundError' })
          ),
        },
        configurable: true,
        writable: true,
      })
    })

    await page.goto('/')
    await page.getByRole('button', { name: 'Camera' }).click()
    await expect(page.getByText('Camera Error')).toBeVisible()

    await expect(page.getByRole('button', { name: 'Retry Camera' })).toBeVisible()
  })
})
