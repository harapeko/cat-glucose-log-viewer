import { type Context, Hono } from 'hono'
import type { AppEnv } from '../../shared/http/env'
import type { CsvStore } from '../../shared/store/csvStore'
import { type Records, recordsFromText } from '../../shared/store/records'
import { ConfirmReplacePage } from './ConfirmReplacePage'
import { DownloadPage } from './DownloadPage'
import type { ImportError } from './ImportCard'
import { ImportPage } from './ImportPage'
import { IMPORT_PATH } from './paths'
import { replaceChecks } from './replace'

/** 読み込む画面を描く（読み込めなかったときは 400 と理由） */
const renderImport = (c: Context<AppEnv>, error?: ImportError) => {
  if (error) c.status(400)
  return c.render(<ImportPage error={error} records={c.var.records.kind} />, {
    title: c.var.dictionary.importCsv.title,
  })
}

/** 送られた CSV。読めたら中身と記録、読めなければ理由 */
type Upload = { kind: 'ok'; text: string; records: Extract<Records, { kind: 'ok' }> } | ImportError

const readUpload = async (c: Context<AppEnv>): Promise<Upload> => {
  const file = (await c.req.parseBody())['csv']
  if (!(file instanceof File) || file.size === 0) return { kind: 'noFile' }
  const text = await file.text()
  const records = recordsFromText(text)
  return records.kind === 'ok' ? { kind: 'ok', text, records } : records
}

/**
 * CSV を読み込む画面。送られた CSV を読めたら、元の CSV をそのまま置き場所に残し（前のものは置き換える）、トップへ移る。
 * 生成者が前と違うときと、前より古いときは、確認を待つ置き場所に残して確かめる。読めなければ理由を出し、置き場所は変えない。
 * 移るときは、送り直しにならないよう 303 で GET のページへ移す
 */
export const createImportRoute = (store: CsvStore) => {
  /** 確認を待つ CSV を、今の記録の CSV にする */
  const replaceWith = async (text: string) => {
    await store.save(text, 'latest')
    await store.remove('pending')
  }
  return new Hono<AppEnv>()
    .get('/', (c) => renderImport(c))
    .get('/download', (c) => c.render(<DownloadPage />, { title: c.var.dictionary.importCsv.downloadPage.title }))
    .post('/', async (c) => {
      const upload = await readUpload(c)
      if (upload.kind !== 'ok') return renderImport(c, upload)
      const { text, records } = upload
      const current = c.var.records
      // DEMO の記録は、確かめずに置き換える
      const checks = current.kind === 'ok' && !current.demo ? replaceChecks(current, records) : []
      if (checks.length > 0) {
        await store.save(text, 'pending')
        return c.render(<ConfirmReplacePage checks={checks} />, { title: c.var.dictionary.importCsv.confirmTitle })
      }
      await replaceWith(text)
      return c.redirect('/', 303)
    })
    .post('/confirm', async (c) => {
      const pending = await store.load('pending')
      if (pending === undefined) return c.redirect(IMPORT_PATH, 303)
      await replaceWith(pending)
      return c.redirect('/', 303)
    })
    .post('/cancel', async (c) => {
      await store.remove('pending')
      return c.redirect(IMPORT_PATH, 303)
    })
    .post('/clear', async (c) => {
      await store.clear()
      return c.redirect('/', 303)
    })
}
