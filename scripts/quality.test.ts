import { expect, test } from 'bun:test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { mutationNote } from './quality'

test('過去の Stryker 結果は、欠落・破損・変更・一致を区別し、今回の合格扱いにしない', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'viewer-report-'))
  const report = join(dir, 'mutation.json')
  const name = 'src/shared/store/records.ts'
  const save = (source: string) => Bun.write(report, JSON.stringify({ files: { [name]: { source } } }))
  try {
    expect(await mutationNote(report)).toContain('未実施（レポートなし）')
    await Bun.write(report, '{')
    expect(await mutationNote(report)).toContain('警告')
    await save('old')
    expect(await mutationNote(report)).toContain('1 件中 1 件が不一致')
    await save(await Bun.file(name).text())
    expect(await mutationNote(report)).toContain('未実施（過去の対象ソースは一致')
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
