import { f } from '../../../features/care-guide/model'
import type { Topic } from '../../../features/care-guide/model'
import { KEEP_MEDICINE, REMISSION_CHECK } from '../cautions'

export const remissionTopic: Topic = {
  slug: 'remission',
  title: '寛解',
  summary: '寛解の定義、寛解率、寛解までの期間、再発',
  articles: [
    {
      slug: 'definition',
      title: '寛解の定義',
      conclusion: f(
        '寛解とは、インスリンなどの治療なしで正常な血糖値が保たれている状態です。治ったわけではなく、再発もよくあります。',
        'aaha:s9',
        'icc:s3',
      ),
      table: {
        caption: '資料による定義の違い',
        head: ['資料', '定義'],
        rows: [
          ['AAHA 2026', 'インスリンや飲み薬の血糖降下薬なしで、正常な血糖値が 4 週間を超えて保たれる'],
          ['iCatCare 2025', 'インスリンが 4 週間以上まったく要らず、糖尿病の症状がない'],
        ],
        refs: ['aaha:s9', 'icc:s3'],
      },
      know: [
        f('寛解は、ほぼ猫だけにみられる現象とされています。', 'aaha:s9'),
        f(
          'AAHA は、寛解しても膵臓のインスリンの予備力は限られたままだとしています。iCatCare も、寛解を「定義上、一時的な状態」としています。',
          'aaha:s9',
          'icc:s3',
        ),
        f('SGLT2 阻害薬で治療している猫の寛解は、まだ十分に調べられていません。', 'aaha:s9', 'icc:s3'),
      ],
      care: [REMISSION_CHECK],
      related: ['learn/remission/rates', 'learn/remission/relapse'],
    },
    {
      slug: 'rates',
      title: '寛解率',
      conclusion: f(
        '寛解率は研究によって大きく違います。AAHA は米国での平均の目安として約 30% を使うことを支持しています。',
        'aaha:s9',
      ),
      table: {
        caption: '資料に書かれた寛解率（集団での数字）',
        head: ['資料', '数字', '条件'],
        rows: [
          ['AAHA 2026 第9章', '約 30%', '米国での平均の目安（専門家委員会）'],
          ['AAHA 2026 第8章', '15〜100%', '高たんぱく・低炭水化物食とインスリンを組み合わせた報告の幅'],
          ['iCatCare 2025', '11%〜60% 超', '研究ごとのばらつき'],
          [
            'AAHA 2026 第9章',
            '9.8% / 8.5%',
            '2024年の研究。過去にケトアシドーシスがあった猫 / 診断時に神経障害があった猫',
          ],
        ],
        refs: ['aaha:s9', 'aaha:s8', 'icc:s3'],
      },
      know: [
        f(
          '幅が広いのは、猫の糖尿病のタイプがさまざまで、研究ごとに猫の特徴や治療が違うためと説明されています。',
          'aaha:s9',
          'icc:s3',
        ),
        f(
          '肥満や最近のステロイド使用など、インスリンの効きを悪くする原因を取り除ける猫は、寛解しやすいとされています。',
          'aaha:s9',
        ),
        f('先端巨大症（成長ホルモンの過剰）の猫は、その病気の治療なしには寛解が期待できません。', 'aaha:s9'),
      ],
      care: ['これらは集団での数字で、この子が寛解するかどうかを示すものではありません。', KEEP_MEDICINE],
      related: ['learn/remission/timing', 'learn/drugs/compare'],
    },
    {
      slug: 'timing',
      title: '寛解までの期間',
      conclusion: f('寛解する猫の多くは、治療を始めてから 6 か月以内に寛解します。', 'aaha:s9', 'aaha:s11'),
      know: [
        f('寛解した猫の約 25% は診断後 2〜3 か月で、過半数は 6 か月以内に寛解したとされています。', 'aaha:s9'),
        f(
          '早く良いコントロールを得ること、糖尿病の期間が短いこと、診断時の高血糖が軽いことが、寛解の予測因子に挙げられています。',
          'icc:s3',
        ),
        f(
          '太っている猫が、インスリン治療の最初の1か月で体重の 2% 以上減ることも、寛解の予測因子とされています。',
          'icc:s3',
        ),
        f('寛解が続く期間は数週間〜数年で、中央値は 120〜150 日と報告されています。', 'icc:s3'),
      ],
      care: [
        f(
          '寛解に気づかずにインスリンを続けると低血糖の危険があります。必要な量が減ってきた、低血糖が出るといったときは獣医師に相談します。',
          'aaha:s9',
        ),
        REMISSION_CHECK,
      ],
      related: ['learn/remission/relapse', 'learn/drugs/cautions'],
    },
    {
      slug: 'relapse',
      title: '再発',
      conclusion: f(
        '寛解した猫の 13〜40% が再発すると報告されています。2回目の寛解は起こりにくくなります。',
        'icc:s3',
        'aaha:s9',
      ),
      know: [
        f(
          '再発した猫は β細胞を多く失っていて、その後はずっとインスリンが必要になることが多いとされています。',
          'aaha:s9',
        ),
        f('2回目の寛解率は 0〜22% と報告されています。', 'aaha:s9'),
        f('寛解のあとも、体重管理と低炭水化物の缶詰の食事を続けることが勧められています。', 'aaha:s9'),
        f('iCatCare は、寛解中の体型をボディコンディションスコア 4〜5/9 に保つことを勧めています。', 'icc:s3'),
        f('6 か月ごとの診察で症状・体重・検査を確かめると、再発を早く見つけられる可能性があります。', 'aaha:s9'),
      ],
      care: [
        f('たくさん飲む・尿が多いなど、診断前と同じ症状が戻ってきたら獣医師に相談します。', 'aaha:s9', 'aaha:s2'),
        '前に使っていたインスリンを、自分の判断で打ち始めないでください。',
      ],
      related: ['learn/remission/definition', 'daily/observation/appetite'],
    },
  ],
}
