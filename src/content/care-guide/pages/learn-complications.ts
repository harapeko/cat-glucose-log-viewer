import { f } from '../../../features/care-guide/model'
import type { Topic } from '../../../features/care-guide/model'
import { KEEP_MEDICINE, LOW_READING } from '../cautions'

export const complicationsTopic: Topic = {
  slug: 'complications',
  title: '合併症',
  summary: '低血糖、神経障害、ケトアシドーシス、ほかの病気との関係',
  articles: [
    {
      slug: 'hypoglycemia',
      title: '低血糖',
      conclusion: f(
        '低血糖は、インスリン治療で起こり、命に関わることもある合併症です。AAHA は 60 mg/dL 未満を低血糖として扱っています。',
        'aaha:s9',
        'aaha:s13',
        'aaha:s15',
      ),
      know: [
        f(
          '原因: インスリンの過量、インスリンの効きを悪くする病気の変化、気づかれない寛解、食べる量の減少（食事の変更・腸の病気・膵炎など）。',
          'aaha:s10',
        ),
        f(
          'AAHA は、低血糖のあと、体の反応でかえって高血糖になることがあると説明しています（ソモジー効果）。iCatCare は、猫でこれが起こる証拠はないとしています。',
          'aaha:s13',
          'icc:complications',
        ),
        f(
          '尿糖が出なくなったときは、とても良いコントロールの場合と、低血糖が続いている場合があります。どちらかを家で決めずに、すぐに獣医師に相談します。',
          'aaha:s9',
          'aaha:s7',
        ),
      ],
      care: [LOW_READING, '低血糖のサインと家での対応は「緊急時の対応 › 低血糖」を見てください。'],
      related: ['daily/emergency/hypoglycemia', 'learn/management/nadir'],
    },
    {
      slug: 'neuropathy',
      title: '神経障害',
      conclusion: f(
        '高い血糖が長く続くと神経障害が起こり、かかとを地面につけて歩く（蹠行）ことがあります。',
        'icc:s5',
        'aaha:s2',
      ),
      know: [
        f('後ろ足の弱さとして気づかれることがあります。', 'aaha:s2'),
        f('神経障害は、新しく診断された猫で確認する合併症の一つに挙げられています。', 'aaha:s4'),
        f(
          'iCatCare は、神経障害がある猫は寛解しにくいとしています。また、AAHA が紹介する 2024 年の研究では、診断時に神経障害があった猫の寛解率は 8.5% でした。',
          'icc:s3',
          'aaha:s9',
        ),
      ],
      unverified: ['神経障害が治療でどのくらい回復するか（確認した範囲で記載なし）'],
      related: ['daily/observation/weight', 'learn/remission/rates'],
    },
    {
      slug: 'dka',
      title: 'ケトアシドーシス',
      conclusion: f(
        '糖尿病性ケトアシドーシスは、インスリン不足で脂肪の分解からケトン体が増え、血液が酸性に傾き、脱水や電解質の乱れが起こる、命に関わる状態です。',
        'aaha:s12',
      ),
      know: [
        f('新しく糖尿病になった猫にも、治療中の猫にも起こります。', 'aaha:s12'),
        f(
          '元気な猫で尿にケトンが出ることもあり、その場合はケトアシドーシスとして扱わないとされています。判断するのは獣医師なので、ケトンが出たら、元気に見えても動物病院に連絡します。',
          'aaha:s12',
        ),
        f(
          'SGLT2 阻害薬では、血糖値があまり高くない（250 mg/dL 未満が多い）ケトアシドーシスがまれに起こります。',
          'aaha:s12',
        ),
        f('過去にケトアシドーシスがあった猫でも寛解することがあり、2024 年の研究では 9.8% でした。', 'aaha:s9'),
      ],
      care: ['サインと受診の目安は「緊急時の対応 › 糖尿病性ケトアシドーシス」を見てください。'],
      related: ['daily/emergency/dka', 'learn/complications/comorbidities'],
    },
    {
      slug: 'comorbidities',
      title: '併発疾患',
      conclusion: f(
        'ほかの病気があると、インスリンが効きにくくなったり、ケトアシドーシスのきっかけになったりします。',
        'aaha:s10',
        'aaha:s12',
      ),
      know: [
        f(
          'インスリンの効きを悪くする病気として、歯の病気、細菌感染、膵炎、炎症性腸疾患、先端巨大症などが挙げられています。',
          'aaha:s10',
        ),
        f(
          '新しく診断された猫では、膵炎、甲状腺機能亢進症、腎臓病、副腎皮質機能亢進症、先端巨大症などがないかを調べます。',
          'aaha:s4',
        ),
        f('先端巨大症は、糖尿病の猫の 3〜5 匹に 1 匹にあると考えられています。', 'icc:s4'),
        f('歯の病気などは、血糖が落ち着くのを待たずに早めに治療するよう勧められています。', 'aaha:s9'),
        f('膵炎は糖尿病とよく一緒にみられますが、膵炎があっても良いコントロールや寛解は可能とされています。', 'icc:s4'),
      ],
      care: [
        f('インスリンの効きを悪くする薬は、可能なら中止を検討するとされています。決めるのは獣医師です。', 'aaha:s10'),
        KEEP_MEDICINE,
      ],
      askVet: ['この子に、ほかの病気がないか（検査の結果）'],
      related: ['learn/basics/mechanism', 'learn/complications/dka'],
    },
  ],
}
