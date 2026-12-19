import type { Records } from '../../shared/store/records'

type OkRecords = Extract<Records, { kind: 'ok' }>

/** 記録（血糖値と値のない記録）の最後の日時（YYYY-MM-DD HH:mm）。記録が1件もなければ undefined */
export const latestOf = ({ readings, notes }: Pick<OkRecords, 'readings' | 'notes'>): string | undefined =>
  [readings.at(-1), notes.at(-1)]
    .flatMap((r) => (r ? [`${r.date} ${r.time}`] : []))
    .toSorted()
    .at(-1)

/**
 * 置き換える前に確かめること。owner: 生成者が前と違う / older: 今の記録より前の日までしか入っていない（after は最後の日。記録がなければ undefined）
 */
export type ReplaceCheck =
  | { kind: 'owner'; before: string; after: string }
  | { kind: 'older'; before: string; after: string | undefined }

/** 今の記録を新しい CSV の記録で置き換える前に、確かめること。なければ空（そのまま置き換える） */
export const replaceChecks = (current: OkRecords, next: OkRecords): ReplaceCheck[] => {
  const before = latestOf(current)
  const after = latestOf(next)
  return [
    ...(current.owner === next.owner ? [] : [{ kind: 'owner', before: current.owner, after: next.owner } as const]),
    ...(before !== undefined && (after === undefined || after < before)
      ? [{ kind: 'older', before: before.slice(0, 10), after: after?.slice(0, 10) } as const]
      : []),
  ]
}
