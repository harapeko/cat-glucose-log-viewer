import { expect, test } from '@playwright/test'
import { CONTENT_SECURITY_POLICY, pagePolicy } from '../src/shared/http/csp'

test('CSP は最初のページと Service Worker のページの両方に付き、nonce の付いた CSS だけを使い、ほかのサイトへの送信を止める', async ({
  page,
}) => {
  const violations: string[] = []
  page.on('console', (message) => {
    if (message.text().includes('Content Security Policy')) violations.push(message.text())
  })
  const policies: (string | undefined)[] = []
  page.on('response', (response) => {
    if (response.request().isNavigationRequest()) policies.push(response.headers()['content-security-policy'])
  })

  await page.goto('/')
  await expect(page.getByText('まだ記録がありません')).toBeVisible()
  // 置き場所が返す最初のページと、開き直したあと Service Worker が返すページ（こちらは CSS の nonce つき）
  // ブラウザは nonce の属性を読ませない（空になる）ので、nonce のプロパティで読む
  const nonce = String(await page.evaluate("document.querySelector('style#hono-css').nonce"))
  expect(nonce).toBeTruthy()
  expect(policies).toEqual([CONTENT_SECURITY_POLICY, pagePolicy(nonce)])
  await page.getByRole('main').getByRole('link', { name: 'CSV を読み込む' }).click()
  await expect(page.getByLabel('CSV ファイル')).toBeVisible()
  expect(await page.evaluate("document.querySelector('style#hono-css').nonce")).toBe(nonce)
  expect(violations).toEqual([])
  // nonce で許した CSS が効いている
  expect(await page.evaluate('getComputedStyle(document.body).backgroundColor')).toBe('rgb(245, 244, 239)')

  // CSV を選べる画面では同じサイトへの fetch も禁止する
  const local = await page.evaluate(`new Promise((resolve) => {
    document.addEventListener('securitypolicyviolation', (event) => resolve(event.effectiveDirective), { once: true })
    fetch('/import', { method: 'POST', body: 'x' }).catch(() => {})
  })`)
  expect(local).toBe('connect-src')

  // ほかのサイトへの fetch は、ブラウザが CSP で止める（通信の前に止まるので、どこへも届かない）
  const violated = await page.evaluate(`new Promise((resolve) => {
    document.addEventListener('securitypolicyviolation', (event) => resolve(event.effectiveDirective), { once: true })
    fetch('https://example.invalid/').catch(() => {})
  })`)
  expect(violated).toBe('connect-src')
})
