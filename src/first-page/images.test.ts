import { describe, expect, it } from 'bun:test'
import { allArticles, searchArticles } from '../features/care-guide/navigation'
import { articleImage, DOWNLOAD_IMAGE, ICON, SITE_IMAGE } from './images'
import { toJsonLd } from './structuredData'

/** PNG の先頭に書いてある幅と高さ */
const sizeOf = async (name: string) => {
  const file = await Bun.file(`src/first-page/images/${name}.png`).arrayBuffer()
  const header = new DataView(file)
  return { width: header.getUint32(16), height: header.getUint32(20) }
}

describe('リンクを貼ったときの画像とアイコン', () => {
  it('サイトと、検索から開けるすべてのページに、伝えたとおりの大きさの画像がある', async () => {
    for (const { name, width, height } of [
      SITE_IMAGE,
      DOWNLOAD_IMAGE,
      ...searchArticles().map((p) => articleImage(p.article)),
    ])
      expect({ name, ...(await sizeOf(name)) }).toEqual({ name, width, height })
  })

  it('画像を描いた記事は3つで、ほかの記事はサイトの画像を使う', () => {
    const drawn = allArticles().filter(({ article }) => articleImage(article) !== SITE_IMAGE)
    expect(drawn.map(({ href }) => href)).toEqual([
      '/care/daily/glucose/libre',
      '/care/daily/glucose/curve',
      '/care/vet/visit-info/glucose',
    ])
  })

  it('アイコンは、伝えたとおりの大きさの正方形', async () => {
    expect(await sizeOf(ICON.name)).toEqual({ width: ICON.size, height: ICON.size })
  })
})

it('検索エンジン向けのデータの中の文で、<script> が途中で閉じない', () => {
  const json = toJsonLd({ name: '</script><b>' })
  expect(json).not.toContain('<')
  expect(JSON.parse(json)).toEqual({ name: '</script><b>' })
})
