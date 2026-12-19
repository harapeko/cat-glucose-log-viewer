// 最初のページ・登録のスクリプト・Service Worker をつなぐ名前。
// URL は / から書く（相対にすると、/daily/… のような深い URL で開いたときに読めない）。

/** 公開する URL（wrangler.jsonc のドメインと同じ） */
export const SITE_URL = 'https://cat-glucose-log-viewer.harapeko.dev/'

/** Service Worker の URL。ビルドは src/sw/sw.ts をこの名前で置く */
export const SW_PATH = '/sw.js'

/** 登録のスクリプトの URL。ビルドは src/first-page/register.ts をこの名前で置く */
export const REGISTER_PATH = '/register.js'

/** Service Worker を使えないときに見せる文の要素の id */
export const CANNOT_OPEN_ID = 'cannot-open'
