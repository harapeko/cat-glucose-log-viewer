import { useDictionary } from '../../shared/i18n/useDictionary'
import type { Records } from '../../shared/store/records'
import { PageHeader } from '../../shared/ui/PageHeader'
import { DownloadSteps } from './DownloadSteps'
import { ImportCard, type ImportError } from './ImportCard'
import { InputExamples } from './InputExamples'

type Props = { error?: ImportError | undefined; records: Records['kind'] }

/** CSV を選んで読み込む画面 */
export const ImportPage = ({ error, records }: Props) => (
  <>
    <PageHeader title={useDictionary().importCsv.title} />
    <ImportCard error={error} records={records} />
    <DownloadSteps />
    <InputExamples />
  </>
)
