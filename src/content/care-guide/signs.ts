// 記録の見方の記事の先頭に出す文（文章のデータ）。検索からその記事だけを開いた人にも、受診を遅らせないため
import { f } from '../../features/care-guide/model'

export const HYPOGLYCEMIA_SIGNS = f(
  'ぐったりする、ふらつく、震える、けいれんするなどの様子があれば、すぐに動物病院に連絡してください。',
  'aaha:s7',
  'aaha:s11',
)
