import { describe, expect, it } from 'bun:test'
import { createApp } from '../app'
import { ja } from '../shared/i18n/ja'
import { memoryCsvStore } from '../shared/store/csvStore'
import { structuredData } from '../testing/structuredData'
import { renderDownloadPage } from './downloadPage'

const TITLE = 'LibreView から CSV をダウンロードする手順'
const URL = 'https://cat-glucose-log-viewer.harapeko.dev/import/download'
const IMAGE = 'https://cat-glucose-log-viewer.harapeko.dev/images/download.png'
const words = ja.importCsv

describe('renderDownloadPage（検索から開ける、CSV をダウンロードする手順）', () => {
  it('題・説明・正式な URL・画像と、登録のスクリプトを head に置く', async () => {
    const html = await renderDownloadPage(ja)
    expect(html).toStartWith('<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"/>')
    expect(html).toContain(`<title>${TITLE} | ねこ血糖ログビューア</title>`)
    expect(html).toContain(`<meta name="description" content="${words.downloadPage.lead}"/>`)
    expect(html).toContain(`<link rel="canonical" href="${URL}"/>`)
    expect(html).toContain(`<meta property="og:image" content="${IMAGE}"/>`)
    expect(html).toContain('<script src="/register.js" defer=""></script></head>')
  })

  it('検索エンジンに、題・説明・画像・作者と、サイトの中での場所を伝える', async () => {
    expect(structuredData(await renderDownloadPage(ja))).toEqual([
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: TITLE,
        description: words.downloadPage.lead,
        image: IMAGE,
        author: { '@type': 'Person', name: 'harapeko', url: 'https://github.com/harapeko' },
        mainEntityOfPage: URL,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'ねこ血糖ログビューア',
            item: 'https://cat-glucose-log-viewer.harapeko.dev/',
          },
          { '@type': 'ListItem', position: 2, name: TITLE },
        ],
      },
    ])
  })

  it('画面と同じ文を、落とさずに載せる', async () => {
    const html = await renderDownloadPage(ja)
    const screen = await (await createApp({ store: memoryCsvStore() }).request('/import/download')).text()
    const { download, downloadPage: page } = words
    const lines = [
      page.title,
      page.lead,
      page.device,
      page.before.title,
      ...page.before.items,
      download.title,
      download.login.after,
      download.open,
      download.save,
      download.asIs,
      page.contents.title,
      ...page.contents.items,
      page.after.title,
      page.after.text,
      page.sources.title,
      ...page.sources.items.flatMap(({ label, url }) => [label, `href="${url}"`]),
      '資料を確かめた日: 2026年12月23日。',
    ]
    for (const line of lines) {
      expect(html).toContain(line)
      expect(screen).toContain(line)
    }
  })

  it('サイトの中へのリンクは、Service Worker がなくても読めるトップだけにする', async () => {
    const links = [...(await renderDownloadPage(ja)).matchAll(/<a href="(\/[^"]*)"/g)].map(([, link]) => link)
    expect(new Set(links)).toEqual(new Set(['/']))
  })
})
