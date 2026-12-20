import { createOnFetch } from './handler'

// ビルド時に埋め込む。通信できないときも、登録済みの版と同じスクリプトを各タブに渡せる。
declare const VIEWER_SOURCE: string
declare const PAGE_PATHS: string[]
declare const ICON_URL: string
declare const self: ServiceWorkerGlobalScope

// 前の版のタブが残っていても待たずに切り替え、入れ替わったあとの再読み込みから新しい版を返す。
// 開いているタブは読み込み済みのスクリプトだけで動くので、途中で画面は変わらない。
self.addEventListener('install', (event) => event.waitUntil(self.skipWaiting()))
self.addEventListener('fetch', createOnFetch(VIEWER_SOURCE, PAGE_PATHS, ICON_URL))
