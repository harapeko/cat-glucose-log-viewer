import { Hono } from 'hono'
import type { AppEnv } from '../../shared/http/env'
import { demoCsv } from '../../shared/libre/demoCsv'
import type { CsvStore } from '../../shared/store/csvStore'

/** DEMO の記録をこのタブに置き、トップへ移る。自分の CSV を読み込んであるときは、消さずにそのまま移る */
export const createDemoRoute = (store: CsvStore) =>
  new Hono<AppEnv>().post('/', async (c) => {
    if (c.var.records.kind !== 'ok') await store.save(demoCsv())
    return c.redirect('/', 303)
  })
