import { css, cx } from 'hono/css'
import { Card } from '../../../shared/ui/Card'
import type { Category, Topic } from '../model'
import { articleHref, topicHref } from '../navigation'
import { listClass, mutedClass } from './styles'

const titleClass = css`
  margin: 0 0 2px;
  font-family: var(--title-font);
  font-size: 17px;
`
const summaryClass = css`
  margin: 0 0 8px;
`

/** 話題の見出し・説明・記事へのリンク（カテゴリのページで使う） */
export const TopicCard = ({ category, topic }: { category: Category; topic: Topic }) => (
  <Card>
    <h2 class={titleClass}>
      <a href={topicHref(category, topic)}>{topic.title}</a>
    </h2>
    <p class={cx(mutedClass, summaryClass)}>{topic.summary}</p>
    {topic.articles.length > 0 && (
      <ul class={listClass}>
        {topic.articles.map((article) => (
          <li>
            <a href={articleHref(category, topic, article)}>{article.title}</a>
          </li>
        ))}
      </ul>
    )}
  </Card>
)
