import { test, expect } from '@playwright/test'
import { execSync } from 'child_process'

test('next build exits cleanly', () => {
  const result = execSync('npm run build', {
    encoding: 'utf-8',
    timeout: 120_000,
  })
  expect(result).toContain('Compiled successfully')
})
