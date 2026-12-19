import { expect, test } from '@playwright/test'

const running = 'document.getAnimations().length'

test('猫は動き、端末で動きを減らす設定にしていれば止まる', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('まだ記録がありません')).toBeVisible()
  expect(await page.evaluate(running)).toBeGreaterThan(0)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await page.evaluate(running)).toBe(0)
})
