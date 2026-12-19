import type { AboutWords } from '../../shared/i18n/words/about'
import { OTHER_COUNTRIES_ISSUE } from './links'

/** 英語の人にも見つけてもらうための一文。英語のまま出す（記録がないときのトップと、最初のページ） */
export const EnglishNote = ({ words }: { words: AboutWords['english'] }) => (
  <p lang="en">
    {words.before}
    <a href={OTHER_COUNTRIES_ISSUE}>{words.link}</a>
    {words.after}
  </p>
)
