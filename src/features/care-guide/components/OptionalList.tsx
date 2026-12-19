import { Card } from '../../../shared/ui/Card'
import { listClass } from './styles'

/** 見出しつきの箇条書き。項目がなければ何も出さない */
export const OptionalList = ({ title, items }: { title: string; items?: readonly string[] | undefined }) =>
  items && items.length > 0 ? (
    <Card title={title}>
      <ul class={listClass}>
        {items.map((item) => (
          <li>{item}</li>
        ))}
      </ul>
    </Card>
  ) : null
