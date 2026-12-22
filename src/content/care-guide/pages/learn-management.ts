import { f } from '../../../features/care-guide/model'
import type { Topic } from '../../../features/care-guide/model'
import { LOW_READING, NO_SELF_ADJUSTMENT } from '../cautions'

export const managementTopic: Topic = {
  slug: 'management',
  title: '血糖管理',
  summary: '治療の目標、インスリンの効き方、最低血糖値',
  articles: [
    {
      slug: 'goals',
      title: '治療目標',
      conclusion: f(
        '治療の成功とは、低血糖を起こさずに症状が良くなることです。数値だけでなく、猫そのものの様子を見ます。',
        'aaha:s7',
        'aaha:sheet',
      ),
      table: {
        caption: 'インスリン治療中の猫の血糖の目安（AAHA 2026）',
        head: ['指標', '目安'],
        rows: [
          ['血糖の変動範囲', '80〜300 mg/dL'],
          ['理想的な最低血糖値', '80〜150 mg/dL'],
          ['明らかな低血糖', '60 mg/dL 未満'],
        ],
        refs: ['aaha:s7', 'aaha:s13', 'aaha:s15'],
      },
      know: [
        f('よくコントロールされている猫でも、リブレの値が 250〜350 mg/dL と高めに出ることがあります。', 'aaha:s7'),
        f('症状が落ち着いている猫を、250 mg/dL を超える値のまま管理することもよくあるとされています。', 'aaha:s10'),
        f('人とは違い、猫では厳しい血糖コントロールは難しいとされています。', 'aaha:s7'),
        f('糖尿病の猫の多くは、質のよいふつうの生活を送れるとされ、寛解する猫もいます。', 'icc:guide', 'aaha:sheet'),
      ],
      care: [
        f(
          'このサイトの日内グラフと「目標範囲内であった時間」は、この表の数字で色分けしています。表は一般的な目安で、この子の目標は主治医と決めます。',
          'aaha:s7',
          'aaha:s13',
        ),
        NO_SELF_ADJUSTMENT,
      ],
      related: ['learn/management/nadir', 'daily/glucose/curve'],
    },
    {
      slug: 'insulin-action',
      title: 'インスリンの作用',
      conclusion: f(
        '注射するインスリンは、製品ごとに「いつ血糖値が最も下がるか」と「どれだけ効き目が続くか」が違います。',
        'aaha:s7',
      ),
      table: {
        caption:
          'おもなインスリンの種類と、猫での効き目の長さ（iCatCare 2025 の表3 から選んで日本語にしたもの。CC BY-NC 4.0。製品名は海外のもので、日本の製品名との対応は確認していない）',
        head: ['種類（製品の例）', '効き目の長さ', '濃度'],
        rows: [
          ['グラルギン U-100（Lantus など）', '中間型', 'U-100'],
          ['PZI（ProZinc）', '中間型', 'U-40'],
          ['レンテ（Vetsulin・Caninsulin）', '中間型', 'U-40'],
          ['デグルデク（Tresiba）', '中間型', 'U-100・U-200'],
          ['グラルギン U-300（Toujeo）', '持効型', 'U-300'],
        ],
        refs: ['icc:t3'],
      },
      know: [
        f(
          '表の区分は猫でのものです。人では長く効くとされる製品も、猫ではそこまで長く効かず、中間型に入ることがあります。',
          'icc:insulin',
        ),
        f(
          '中間型は、少なくとも1日2回の注射が要るとされています。持効型は、はっきりした山がなく 16〜24 時間効くものを指しますが、グラルギン U-300 でも1日1回では足りないことが多いとされています。',
          'icc:insulin',
        ),
        f(
          '最低値までの時間と効き目が続く時間の目安は、AAHA の表7.1 に製品ごとに載っています。グラルギン U-100 の値は訂正されているので、新しい版の表で確かめます。',
          'aaha:t71',
        ),
        f('猫では、12 時間ごと（1日2回）の注射が多いとされています。', 'aaha:s7', 'aaha:s11'),
        f('必要な量は時間とともに変わります。', 'aaha:s11'),
        f('NPH インスリンは猫では効き目が短すぎる（8 時間未満）ため、適さないとされています。', 'aaha:s7'),
      ],
      care: [
        '使う製品・量・回数は、自分で変えずに、主治医に確かめます。表の区分は一般的な目安で、それぞれの猫への指示ではありません。',
      ],
      unverified: [
        '日本で販売されている製品名（「ランタス」「ランタスXR」など）と、表の海外の製品との対応（確認していない）',
      ],
      related: ['learn/drugs/compare'],
    },
    {
      slug: 'nadir',
      title: '血糖曲線と最低血糖値',
      conclusion: f(
        '最低血糖値（ナディア）は、注射のあと血糖値が最も下がったときの値です。獣医師が量を調整するときは、まず最低値を目安の範囲に入れることを目指すとされています。',
        'aaha:s13',
      ),
      know: [
        f('理想的な最低値は 80〜150 mg/dL です。', 'aaha:s13'),
        f(
          'AAHA は、血糖値が 60 mg/dL 未満になったり急に下がったりすると、体が血糖を上げるホルモンを出し、その後かえって高血糖になることがあると説明しています（ソモジー効果）。iCatCare は、猫でこれが起こる証拠はないとしています。',
          'aaha:s13',
          'icc:complications',
        ),
        f(
          '病院で測る血糖曲線は、今は日常のモニタリングには勧められていません。リブレのような持続測定のほうが、多くの情報が得られるとされています。',
          'aaha:s13',
          'aaha:s7',
        ),
        f(
          '血糖の確認は、インスリンを始めたとき・量を変えたときの 5〜14 日後、症状がぶり返したとき、低血糖が疑われるときに行います。',
          'aaha:s13',
        ),
      ],
      care: [NO_SELF_ADJUSTMENT, LOW_READING],
      related: ['daily/glucose/curve', 'learn/complications/hypoglycemia'],
    },
  ],
}
