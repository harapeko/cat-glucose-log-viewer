import { CatBanner } from '../../shared/cats/Banners'
import { useDictionary } from '../../shared/i18n/useDictionary'
import type { Records } from '../../shared/store/records'
import { EnglishNote } from '../about/EnglishNote'
import { DownloadSteps } from './DownloadSteps'
import { ImportCard } from './ImportCard'

/** 記録がないときのトップ。ページを移らなくても、ここで CSV を選んで読み込める */
export const WelcomePage = ({ records }: { records: Records['kind'] }) => {
  const t = useDictionary()
  return (
    <>
      <CatBanner />
      <ImportCard
        title={t.importCsv.title}
        status={records === 'unreadable' ? t.unreadableRecords : t.noRecords}
        records={records}
      >
        <EnglishNote words={t.about.english} />
      </ImportCard>
      <DownloadSteps />
    </>
  )
}
