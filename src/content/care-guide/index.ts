// ケアガイドの全体の構成（文章のデータ）。ここに並べた順で、目次・前後のページが決まる
import type { Category, Topic } from '../../features/care-guide/model'
import { emergencyTopic } from './pages/daily-emergency'
import { foodTopic } from './pages/daily-food'
import { glucoseTopic } from './pages/daily-glucose'
import { insulinTopic } from './pages/daily-insulin'
import { observationTopic } from './pages/daily-observation'
import { basicsTopic } from './pages/learn-basics'
import { complicationsTopic } from './pages/learn-complications'
import { drugsTopic } from './pages/learn-drugs'
import { managementTopic } from './pages/learn-management'
import { remissionTopic } from './pages/learn-remission'
import { beforeVisitTopic, visitInfoTopic } from './pages/vet'

const referencesTopic: Topic = {
  slug: 'references',
  title: '参考資料・用語集',
  summary: 'このガイドの出典（発行時期・訂正情報・使用条件）と、よく出てくる言葉',
  special: 'references',
  articles: [],
}

export const CARE_GUIDE: readonly Category[] = [
  {
    id: 'daily',
    title: '毎日のお世話',
    summary: 'インスリン注射、食事、血糖測定、健康観察、緊急時の対応',
    topics: [insulinTopic, foodTopic, glucoseTopic, observationTopic, emergencyTopic],
  },
  {
    id: 'vet',
    title: '通院・獣医師との相談',
    summary: '診察前の確認、診察で伝えること',
    topics: [beforeVisitTopic, visitInfoTopic],
  },
  {
    id: 'learn',
    title: '糖尿病を学ぶ',
    summary: '病気の基礎、血糖管理、治療薬、寛解、合併症、参考資料',
    topics: [basicsTopic, managementTopic, drugsTopic, remissionTopic, complicationsTopic, referencesTopic],
  },
]
