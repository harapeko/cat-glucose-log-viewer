// タブの中だけで Hono を呼び出す。Request はページを描くための入力で、ネットワークには送らない。
import { createApp } from '../app'
import { CLEAR_PATH, CONFIRM_PATH } from '../features/import/paths'
import { ja } from '../shared/i18n/ja'
import { memoryCsvStore } from '../shared/store/csvStore'
import { unwatchMenu, watchMenu } from './toMenu'

const store = memoryCsvStore()
let app: ReturnType<typeof createApp> | undefined = createApp({ store })
const paths = new Map<string, string>()
let destinations = new WeakMap<HTMLAnchorElement, URL>()

type Navigation = { url: URL; body?: FormData; replace?: boolean }

/** アドレスにはページ名だけを出す。期間や日付は履歴の識別子を使い、このタブでだけ復元する。 */
const remember = (url: URL, replace: boolean) => {
  const key = replace && paths.has(history.state) ? history.state : crypto.randomUUID()
  paths.set(key, url.href)
  const address = url.pathname + url.hash
  if (replace) history.replaceState(key, '', address)
  else history.pushState(key, '', address)
}

// リンクのコピーや別タブで開く操作でも、記録の日付を URL に含めない。
const prepareLinks = (page: Document) => {
  destinations = new WeakMap()
  for (const link of page.querySelectorAll<HTMLAnchorElement>('a[href]')) {
    const url = new URL(link.getAttribute('href') ?? '', location.href)
    if (url.origin !== location.origin || !url.search) continue
    destinations.set(link, url)
    const view = url.searchParams.get('view') === 'period' ? '?view=period' : ''
    link.setAttribute('href', url.pathname + view + url.hash)
  }
  for (const form of page.forms) form.autocomplete = 'off'
}

// 横に隠れた列がある表だけ、Tab で移って矢印キーでスクロールできるようにする。
const tables = new ResizeObserver((entries) => {
  for (const { target } of entries) {
    if (target.scrollWidth > target.clientWidth) target.setAttribute('tabindex', '0')
    else target.removeAttribute('tabindex')
  }
})

const paint = (html: string, status: number) => {
  const page = new DOMParser().parseFromString(html, 'text/html')
  const style = document.querySelector('style#hono-css')
  if (!style || !page.querySelector('main')) throw new Error('render')
  // 外枠の nonce を維持し、Hono が今回のページに生成した CSS だけを差し替える。
  style.textContent = page.querySelector('style#hono-css')?.textContent ?? ''
  document.title = page.title
  page.body.dataset.status = String(status)
  prepareLinks(page)
  tables.disconnect()
  document.body.replaceWith(page.body)
  for (const table of document.querySelectorAll('[data-scroll-table]')) tables.observe(table)
  watchMenu()
}

const request = (url: URL, body?: FormData) => {
  if (!app || url.origin !== location.origin) throw new Error('origin')
  const req = new Request(url, body ? { method: 'POST', body } : {})
  return app.fetch(req, { pageOrigin: location.origin })
}

const resetsRecords = (from: URL, to: URL) => from.pathname === CLEAR_PATH || to.pathname === '/'

const moveToContent = (url: URL, initial: boolean) => {
  const target = url.hash ? document.getElementById(url.hash.slice(1)) : null
  // 最初の表示では通常の Tab 順を保ち、画面の交代後は見出しかリンク先から読み進める。
  const entry =
    target ?? (initial ? null : (document.querySelector<HTMLElement>('main h1') ?? document.querySelector('main')))
  if (target) target.scrollIntoView()
  else window.scrollTo(0, 0)
  if (entry) {
    if (entry.tabIndex < 0) entry.tabIndex = -1
    entry.focus()
  }
}

const navigate = async ({ url, body, replace = false }: Navigation) => {
  if (!app) return
  if (!body || url.pathname !== CONFIRM_PATH) await store.remove('pending')
  const response = await request(url, body)
  const redirect = response.headers.get('location')
  const next = redirect ? new URL(redirect, url) : url
  if (body && resetsRecords(url, next)) paths.clear()
  const result = redirect ? await request(next) : response
  const html = await result.text()
  if (!app) return
  const initial = !document.body.hasAttribute('data-status')
  paint(html, result.status)
  remember(next, replace)
  moveToContent(next, initial)
}

// 連続操作で古い結果が新しい結果を上書きしないよう、順番に処理する。
let queue = Promise.resolve()
const openPage = (navigation: Navigation) => {
  queue = queue
    .then(() => navigate(navigation))
    .catch(() => {
      if (app) document.body.textContent = ja.cannotOpen
    })
}

const plainClick = (event: MouseEvent) =>
  event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey

document.addEventListener('click', (event) => {
  if (!plainClick(event)) return
  if (!(event.target instanceof Element)) return
  const link = event.target.closest('a[href]')
  if (!(link instanceof HTMLAnchorElement) || link.target === '_blank') return
  const url = destinations.get(link) ?? new URL(link.href)
  if (url.origin !== location.origin) return
  event.preventDefault()
  openPage({ url })
})

document.addEventListener('submit', (event) => {
  event.preventDefault()
  const form = event.target
  if (!(form instanceof HTMLFormElement)) return
  const url = new URL(form.action)
  const body = new FormData(form)
  if (form.method === 'post') {
    // WebKit では日本語のファイル名があると Request.formData() で File が文字列になる。
    // タブ内の処理に元の名前は不要なので、内容はそのまま英字名で渡す。
    const csv = body.get('csv')
    if (csv instanceof File) body.set('csv', csv, 'glucose.csv')
    form.reset()
    openPage({ url, body })
  } else {
    url.search = ''
    for (const [key, value] of body) if (typeof value === 'string') url.searchParams.set(key, value)
    openPage({ url })
  }
})

// CSV は、選んだらすぐに読み込む。選ぶのをやめたときは何もしない。
document.addEventListener('change', (event) => {
  const input = event.target
  if (input instanceof HTMLInputElement && input.type === 'file' && input.files?.length) input.form?.requestSubmit()
})

const restore = () => openPage({ url: new URL(paths.get(history.state) ?? location.href), replace: true })
window.addEventListener('popstate', restore)
// 戻る・進むキャッシュから以前の表示が復活しないよう、文書を離れるときに空にする。
window.addEventListener('pagehide', () => {
  // app が持つ CSV の解析キャッシュも一緒に手放す。
  app = undefined
  tables.disconnect()
  unwatchMenu()
  store.close()
  paths.clear()
  destinations = new WeakMap()
  document.body.replaceChildren()
})
window.addEventListener('pageshow', (event) => {
  if (event.persisted) location.reload()
})
restore()
