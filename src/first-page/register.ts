// 最初のページの中で動く。Service Worker を登録し、使えるようになったら同じ URL を開き直す。
// 開き直したページは Service Worker が返す。もう Service Worker が返したページなら開き直さない（繰り返さないため）。
import { CANNOT_OPEN_ID, SW_PATH } from './paths'

const showCannotOpen = () => document.getElementById(CANNOT_OPEN_ID)?.removeAttribute('hidden')

if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .register(SW_PATH)
    .then(() => navigator.serviceWorker.ready)
    .then(() => {
      if (!navigator.serviceWorker.controller) location.reload()
    }, showCannotOpen)
} else {
  showCannotOpen()
}
