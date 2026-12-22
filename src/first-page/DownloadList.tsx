import { LIBREVIEW_URL } from '../features/import/paths'
import type { Dictionary } from '../shared/i18n/dictionary'

/** CSV のダウンロードのしかた（図のない、取り込みの画面と同じ文）。静的なページに置く */
export const DownloadList = ({ words }: { words: Dictionary['importCsv']['download'] }) => (
  <>
    <h2>{words.title}</h2>
    <ol>
      <li>
        <a href={LIBREVIEW_URL}>{words.login.link}</a>
        {words.login.after}
      </li>
      <li>{words.open}</li>
      <li>{words.save}</li>
    </ol>
    <p>{words.asIs}</p>
  </>
)
