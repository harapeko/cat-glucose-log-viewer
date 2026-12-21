// 開発サーバー。src を書き換えるたびに dist/ を作り直し、この PC の中（localhost）だけに配る。
// 置き場所（Cloudflare）と同じく、ないファイルの URL には最初のページを返し、どれにも _headers と同じ保護ヘッダー を付ける。
// 扉（_redirects）はまねない。手元で開いた分が、飛ばし先の「迷子の子猫」に届かないようにする。
import { watch } from 'node:fs'
import { join } from 'node:path'
import { STATIC_HEADERS } from '../src/shared/http/csp'
import { build } from './build'

const ROOT = join(import.meta.dir, '..')
const HEADERS = { 'Cache-Control': 'no-store', ...STATIC_HEADERS }

/** outdir の中のファイルか、.html を足したファイルを返す。なければ（/ のようにフォルダを指すときも）最初のページを返す */
export const serveFile = async (outdir: string, pathname: string): Promise<Response> => {
  const file = Bun.file(join(outdir, pathname))
  if (await file.exists()) return new Response(file, { headers: HEADERS })
  const page = Bun.file(join(outdir, `${pathname}.html`))
  return new Response((await page.exists()) ? page : Bun.file(join(outdir, 'index.html')), {
    headers: { ...HEADERS, 'Content-Type': 'text/html; charset=utf-8' },
  })
}

if (import.meta.main) {
  const outdir = join(ROOT, 'dist')
  // 書き換えが続いても、ビルドは1つずつ順に走らせる
  let building = build(outdir)
  watch(join(ROOT, 'src'), { recursive: true }, () => {
    building = building.then(() => build(outdir)).catch((error: unknown) => console.error(error))
  })
  await building
  const server = Bun.serve({
    hostname: 'localhost',
    port: Number(process.env.PORT ?? 3100),
    fetch: (request) => serveFile(outdir, new URL(request.url).pathname),
  })
  process.stdout.write(`${server.url}\n`)
}
