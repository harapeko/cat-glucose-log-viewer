import { expect, type Page } from '@playwright/test'
import { auto, csv, memo, record } from '../../src/testing/libreCsv'

// E2E で読み込む、作り物の14日分の記録（2026-04-01〜04-14）。15分ごとの自動の記録と、朝夕の食事・インスリン、メモ
const pad = (n: number) => String(n).padStart(2, '0')

/** 1日の値の形（朝に高く、夕方に低い。日ごとに少しずらし、ときどき 80 を下回る） */
const valueAt = (day: number, minutes: number) => Math.round(190 + 120 * Math.sin((minutes - day * 20) / 230))

const rowsOfDay = (day: number) => {
  const date = `2026-04-${pad(day)}`
  const autos = Array.from({ length: 96 }, (_, i) => {
    const minutes = i * 15
    return auto(`${date} ${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`, String(valueAt(day, minutes)))
  })
  return [
    ...autos,
    record('5', `${date} 07:50`, { '炭水化物（グラム）': '30' }),
    record('4', `${date} 08:00`, { '持効型インスリン値（単位）': '2' }),
    record('5', `${date} 19:50`, { '炭水化物（グラム）': '25' }),
    record('4', `${date} 20:00`, { '持効型インスリン値（単位）': '2' }),
    memo(`${date} 12:00`, 'よく寝ていた'),
  ]
}

/** 14日分の CSV */
export const FORTNIGHT = csv(...Array.from({ length: 14 }, (_, i) => rowsOfDay(i + 1)).flat())

/** 今開いている読み込み画面で CSV を選ぶ（確認画面やエラーになる場合もある） */
export const chooseCsv = async (page: Page, text: string) => {
  await page
    .getByLabel('CSV ファイル')
    .setInputFiles({ name: 'glucose.csv', mimeType: 'text/csv', buffer: Buffer.from(text) })
  await page.getByRole('button', { name: '読み込む' }).click()
}

/** 新しいタブで CSV を読み込み、トップ（ダッシュボード）に移るまで待つ */
export const importCsv = async (page: Page, text: string = FORTNIGHT) => {
  await page.goto('/import')
  await chooseCsv(page, text)
  await expect(page.getByRole('heading', { name: 'ダッシュボード' })).toBeVisible()
  await expect(page).toHaveURL('/')
}
