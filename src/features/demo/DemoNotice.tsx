import { css, cx } from 'hono/css'
import { FaceIcon } from '../../shared/cats/Pictures'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { secondaryButtonClass } from '../../shared/ui/buttons'
import { CLEAR_PATH } from '../import/paths'

const noticeClass = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  margin: 2px 2px 18px;
  padding: 8px 14px;
  background: var(--notice);
  box-shadow: var(--dot-edge);
  & p {
    flex: 1 1 240px;
    margin: 0;
  }
`

/** 記録が作り物であることと、DEMO を終わるボタン。印刷では、上の名前の所に出る文だけにする */
export const DemoNotice = () => {
  const t = useDictionary().demo
  return (
    <div class={cx(noticeClass, 'no-print')}>
      <FaceIcon cat="mike" scale={2} />
      <p>{t.notice}</p>
      <form method="post" action={CLEAR_PATH}>
        <button type="submit" class={secondaryButtonClass}>
          {t.end}
        </button>
      </form>
    </div>
  )
}
