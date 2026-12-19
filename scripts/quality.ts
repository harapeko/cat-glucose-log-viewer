// 以前の dist やテスト結果を今回の測定値として扱わない。
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { build } from './build'

type Snapshot = { files: Record<string, { source?: string }> }

/** ソースが一致しても、テストや設定の変更は判定できない。過去の点数は出さない。 */
export const mutationNote = async (path: string) => {
  const file = Bun.file(path)
  if (!(await file.exists())) return '未実施（レポートなし）'
  try {
    const report: Snapshot = await file.json()
    const entries = Object.entries(report.files)
    if (!entries.length) return '警告（対象なし）'
    let changed = 0
    for (const [name, { source }] of entries) {
      if (
        !/^src\/[\w/-]+\.ts$/.test(name) ||
        (await Bun.file(name)
          .text()
          .catch(() => null)) !== source
      )
        changed++
    }
    return changed
      ? `警告（過去の対象 ${entries.length} 件中 ${changed} 件が不一致または照合不可）`
      : '未実施（過去の対象ソースは一致。テスト・設定の鮮度は不明）'
  } catch {
    return '警告（レポートを読み取れません）'
  }
}

if (import.meta.main) {
  const dir = await mkdtemp(join(tmpdir(), 'viewer-quality-'))
  try {
    await build(dir)
    const sw = await Bun.file(join(dir, 'sw.js')).bytes()
    process.stdout.write(`ビルド成功  sw.js ${sw.length} B（gzip ${gzipSync(sw).length} B）\n`)
    process.stdout.write(`Stryker（今回は実行せず）  ${await mutationNote('reports/mutation/mutation.json')}\n`)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}
