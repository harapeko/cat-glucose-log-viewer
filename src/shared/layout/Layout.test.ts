import { describe, expect, it } from 'bun:test'
import { createApp } from '../../app'
import { auto, csv } from '../../testing/libreCsv'
import { memoryCsvStore } from '../store/csvStore'

const FOOTER =
  '作者が自分の猫の記録を見返すために作ったものを公開しています。医療機器ではなく、病気の診断・治療・予防を目的としたものではありません。治療についての判断は、かかりつけの獣医師にご相談ください。'
const TEXT = csv(auto('2026-04-10 07:00', '182'))

const html = async (path: string, text?: string) =>
  (await createApp({ store: memoryCsvStore(text) }).request(path)).text()

describe('外枠', () => {
  it.each(['/', '/import', '/no-such-page'])('%s のいちばん下に、決めた文を出す', async (path) => {
    expect(await html(path)).toMatch(
      new RegExp(
        `<footer class="[^"]+"><p>${FOOTER}</p><p class="no-print"><a href="/about">このサイトについて</a></p></footer>`,
      ),
    )
  })

  it('CSV を読み込んでいれば、生成者の名前を出す（印刷にも出す）。なければ出さない', async () => {
    const page = await html('/daily', TEXT)
    expect(page).toMatch(/<span class="[^"]+">テスト ユーザーさんの記録<\/span>/)
    expect(await html('/import')).not.toContain('さんの記録')
  })

  it('生成者の名前は、HTML として読まずに文字のまま出す', async () => {
    const page = await html('/daily', TEXT.replace('生成者,テスト ユーザー', '生成者,<b>x</b>'))
    expect(page).toContain('&lt;b&gt;x&lt;/b&gt;さんの記録')
    expect(page).not.toContain('<b>x</b>')
  })

  it('ナビは今のページの項目を選んでいることを示し、印刷しない', async () => {
    const page = await html('/daily', TEXT)
    expect(page).toMatch(/<div class="no-print"><nav class="[^"]+" aria-label="ページ">/)
    expect(page).toMatch(/<a href="\/daily" class="[^"]+" aria-current="page"><svg .+?<\/svg>日内グラフ<\/a>/)
    expect(page).toMatch(/<a href="\/import" class="[^"]+"><svg .+?<\/svg>CSV を読み込む<\/a>/)
  })

  it('「メニューへ戻る」は隠して描き、印刷しない（下へスクロールしたときだけ出す）', async () => {
    expect(await html('/history', TEXT)).toMatch(
      /<button type="button" class="[^"]+ no-print" data-to-menu="[^"]*" hidden=""><span aria-hidden="true">↑ <\/span>メニューへ戻る<\/button><\/body>/,
    )
  })

  it.each([
    ['/', undefined],
    ['/', TEXT],
    ['/care', undefined],
    ['/import', undefined],
    ['/no-such-page', undefined],
  ])('%s の猫の絵は、読み上げず、印刷しない', async (path, text) => {
    const pictures = (await html(path, text)).match(/<svg [^>]*shape-rendering="crispEdges"[^>]*>/g) ?? []
    expect(pictures.length).toBeGreaterThan(10)
    for (const picture of pictures) {
      expect(picture).toContain('aria-hidden="true"')
      expect(picture).toMatch(/class="[^"]*\bno-print\b/)
    }
  })

  it('メニューの横・見出し・ページの下に猫を出す。緊急時の対応のページには出さない', async () => {
    const heading = /<header class="[^"]+"><div class="[^"]+"><svg /
    const besideMenu = /<\/nav><\/div><svg /
    const below = /<\/main><div class="[^"]+ no-print"><svg /
    const usual = await html('/care/daily/insulin')
    expect(usual).toMatch(heading)
    expect(usual).toMatch(besideMenu)
    expect(usual).toMatch(below)
    const emergency = await html('/care/daily/emergency/hypoglycemia')
    expect(emergency).not.toMatch(heading)
    expect(emergency).not.toMatch(besideMenu)
    expect(emergency).not.toMatch(below)
  })

  it('ないページは、外枠の中に日本語で 404 を返す', async () => {
    const res = await createApp({ store: memoryCsvStore() }).request('/no-such-page')
    expect(res.status).toBe(404)
    const page = await res.text()
    expect(page).toContain('<p>このページはありません。</p>')
    expect(page).toContain('<title>ねこ血糖ログビューア（cat-glucose-log-viewer）</title>')
  })
})
