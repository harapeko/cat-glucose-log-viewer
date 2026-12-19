import { createOnFetch } from './handler'

// ビルド時に埋め込む。通信できないときも、登録済みの版と同じスクリプトを各タブに渡せる。
declare const VIEWER_SOURCE: string
declare const PAGE_PATHS: string[]
declare const self: ServiceWorkerGlobalScope
self.addEventListener('fetch', createOnFetch(VIEWER_SOURCE, PAGE_PATHS))
