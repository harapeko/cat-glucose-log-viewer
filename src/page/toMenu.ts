// 長いページを下のほうまで見ているときだけ「メニューへ戻る」を出し、押したらメニューへ戻る。
// ページは描き直さないので、選んだ期間や日付はそのまま残る。

const header = new IntersectionObserver(
  (entries) => {
    const button = document.querySelector<HTMLElement>('[data-to-menu]')
    const latest = entries.at(-1)
    if (button && latest) button.hidden = latest.isIntersecting
  },
  // 見る範囲を上へ1画面分広げ、メニューがそれより上へ隠れたら出す
  { rootMargin: '100% 0px 0px' },
)

/** 描いたばかりのページのメニューを見張る */
export const watchMenu = () => {
  header.disconnect()
  const target = document.querySelector('body > header')
  if (target) header.observe(target)
}

export const unwatchMenu = () => header.disconnect()

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element) || !event.target.closest('[data-to-menu]')) return
  window.scrollTo(0, 0)
  // キーボードや読み上げでも、続けてメニューの項目へ進めるようにする
  const menu = document.querySelector<HTMLElement>('body > header nav')
  if (!menu) return
  menu.tabIndex = -1
  menu.focus({ preventScroll: true })
})
