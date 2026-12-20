/** ページに置いた、検索エンジン向けのデータ（JSON-LD）を読む（テスト用） */
export const structuredData = (html: string): unknown[] =>
  [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(([, json = '']) => JSON.parse(json))
