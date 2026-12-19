import { Hono } from 'hono'
import { AboutPage } from './features/about/AboutPage'
import { EnglishNote } from './features/about/EnglishNote'
import { ABOUT_PATH } from './features/about/links'
import { careGuideRoute } from './features/care-guide/route'
import { dailyGraphRoute } from './features/daily-graph/route'
import { renderDashboard } from './features/dashboard/route'
import { DemoButton } from './features/demo/DemoButton'
import { DEMO_PATH } from './features/demo/paths'
import { createDemoRoute } from './features/demo/route'
import { doseLogRoute } from './features/dose-log/route'
import { glucosePatternRoute } from './features/glucose-pattern/route'
import { historyRoute } from './features/history/route'
import { timeInRangeRoute } from './features/time-in-range/route'
import { monthlySummaryRoute, weeklySummaryRoute } from './features/weekly-summary/route'
import { IMPORT_PATH } from './features/import/paths'
import { createImportRoute } from './features/import/route'
import { createNonce, pagePolicy } from './shared/http/csp'
import { recordDatesOf } from './shared/http/params'
import type { AppEnv } from './shared/http/env'
import { sameOriginForms } from './shared/http/sameOrigin'
import { ja } from './shared/i18n/ja'
import { layout } from './shared/layout/Layout'
import type { CsvStore } from './shared/store/csvStore'
import { createRecordLoader } from './shared/store/records'
import { MissingPage, WelcomePage } from './shared/ui/PlainPages'

/**
 * アプリ本体を組み立てる。テストでは app.request で確かめる。
 * 元の CSV の置き場所は引数で受け取る（テストではメモリ）。時計は、使うページを作るときに引数に足す。
 */
export const createApp = ({ store }: { store: CsvStore }) => {
  const loadRecords = createRecordLoader(store)
  return new Hono<AppEnv>()
    .use('*', async (c, next) => {
      const nonce = createNonce()
      c.set('nonce', nonce)
      await next()
      // 404 も、記録を読めずに 500 になったときも含め、返すものすべてに付ける
      c.res.headers.set('Content-Security-Policy', pagePolicy(nonce))
    })
    .use('*', sameOriginForms)
    .use('*', async (c, next) => {
      c.set('dictionary', ja)
      c.set('records', await loadRecords())
      await next()
    })
    .use('*', layout)
    .get('/', (c) => {
      const { records, dictionary } = c.var
      // 血糖値の記録があれば、ダッシュボード（リブレ期間のふりかえり）を出す
      const dates = records.kind === 'ok' ? recordDatesOf(records.readings) : undefined
      if (records.kind === 'ok' && dates !== undefined) return renderDashboard(c, records.readings, dates)
      return c.render(
        <WelcomePage>
          <p>{records.kind === 'unreadable' ? dictionary.unreadableRecords : dictionary.noRecords}</p>
          <p>
            <a href={IMPORT_PATH}>{dictionary.importCsv.link}</a>
          </p>
          <DemoButton />
          <EnglishNote words={dictionary.about.english} />
        </WelcomePage>,
      )
    })
    .route('/history', historyRoute)
    .route('/daily', dailyGraphRoute)
    .route('/pattern', glucosePatternRoute)
    .route('/weekly', weeklySummaryRoute)
    .route('/monthly', monthlySummaryRoute)
    .route('/doses', doseLogRoute)
    .route('/care', careGuideRoute)
    .get(ABOUT_PATH, (c) => c.render(<AboutPage />, { title: c.var.dictionary.about.title }))
    .route('/time-in-range', timeInRangeRoute)
    .route(IMPORT_PATH, createImportRoute(store))
    .route(DEMO_PATH, createDemoRoute(store))
    .notFound((c) => {
      c.status(404)
      return c.render(
        <MissingPage>
          <p>{c.var.dictionary.notFound}</p>
          <p>
            <a href="/">{c.var.dictionary.brand}</a>
          </p>
        </MissingPage>,
      )
    })
}
