import { describe, expect, it } from 'bun:test'
import { createApp } from '../../app'
import { memoryCsvStore } from '../../shared/store/csvStore'

const get = async (path: string) => {
  const res = await createApp({ store: memoryCsvStore() }).request(path)
  return { res, html: await res.text() }
}

describe('このサイトについて', () => {
  it('決めた文言を、見出しごとに出す。ケアガイドには資料を照らし合わせた日を入れる', async () => {
    const { res, html } = await get('/about')
    expect(res.status).toBe(200)
    expect(html).toContain('<title>このサイトについて | ねこ血糖ログビューア（cat-glucose-log-viewer）</title>')
    for (const title of [
      'ねこ血糖ログビューアについて',
      '公開した理由',
      '医療機器ではありません',
      '表示について',
      'ケアガイドについて',
      '記録の扱い',
      '商標',
    ])
      expect(html).toContain(`>${title}</h2>`)
    expect(html).toContain(
      '<p>飼い主が記録を用意できるかどうかで、受けられる獣医療に差が出ると感じ、公開することにしました。</p></div>',
    )
    expect(html).toContain(
      'このサイトは医療機器ではなく、病気の診断・治療・予防を目的としたものではありません。インスリンの量や治療の進め方など、治療についての判断は、必ずかかりつけの獣医師にご相談ください。',
    )
    expect(html).toContain(
      'ケアガイドは、作者が自分の猫のために調べた内容を、出典とともにまとめたものです。2026年12月19日の時点の資料（AAHA 2026・iCatCare 2025）に基づいています。その後の改訂は反映していないことがあります。内容は、出典をご自身でお確かめください。',
    )
    expect(html).toContain(
      '読み込んだ記録（CSV）は、お使いのブラウザの中だけで扱い、記録の中身を外部へ送ることはありません。',
    )
    expect(html).toContain('FreeStyle リブレ・LibreView は Abbott の商標です。このサイトは Abbott とは関係ありません。')
  })

  it('記録がないときのトップに、英語の一文と issue へのリンクを英語のまま出す', async () => {
    const { html } = await get('/')
    expect(html).toContain(
      '<p lang="en">This site currently reads Japanese LibreView CSV exports only. For other countries, see <a href="https://github.com/harapeko/cat-glucose-log-viewer/issues/2">this issue on GitHub</a>.</p>',
    )
  })
})
