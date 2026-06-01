import { test, expect } from '@playwright/test'

test.describe('Admin login flow', () => {
  test('valid credentials → redirect to /admin', async ({ page }) => {
    await page.goto('/admin/login')

    await page.getByLabel('Email').fill('admin@nps.com')
    await page.getByLabel('Password').fill('Admin123!')
    await page.getByRole('button', { name: 'Sign In' }).click()

    // Should redirect to /admin after successful login
    await expect(page).toHaveURL(/\/admin/)
    // Verify content renders (cookie check is unreliable across AuthJS versions)
    await expect(page.locator('.admin-layout')).toBeVisible({ timeout: 3000 })
  })

  test('invalid credentials → error message shown, no session', async ({ page }) => {
    await page.goto('/admin/login')

    await page.getByLabel('Email').fill('admin@nps.com')
    await page.getByLabel('Password').fill('WrongPassword!')
    await page.getByRole('button', { name: 'Sign In' }).click()

    // Error message should appear
    await expect(page.locator('.admin-login-error')).toBeVisible()
    await expect(page.locator('.admin-login-error')).toContainText('Invalid email or password')

    // Should still be on login page
    await expect(page).toHaveURL(/\/admin\/login/)

    // No session cookie
    const cookies = await page.context().cookies()
    const sessionCookie = cookies.find(
      (c) => c.name.includes('session-token') || c.name.includes('authjs.session-token')
    )
    expect(sessionCookie).toBeFalsy()
  })

  test('unauthenticated access to /admin/content → redirect to /admin/login', async ({ page }) => {
    await page.goto('/admin/content')

    // Middleware should redirect unauthenticated users to /admin/login
    await expect(page).toHaveURL(/\/admin\/login/)
  })
})
