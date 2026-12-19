import { f, type GlossaryEntry } from '../../features/care-guide/model'

/** 用語集（五十音順ではなく、ガイドに出てくる順） */
export const GLOSSARY: readonly GlossaryEntry[] = [
  { term: 'mg/dL', description: '血糖値の単位。このサイトとリブレの表示もこの単位です。' },
  {
    term: '最低血糖値（ナディア）',
    description: f('注射のあと血糖値が最も下がったときの値。理想は 80〜150 mg/dL とされています。', 'aaha:s13'),
  },
  { term: '血糖曲線', description: f('一定の間隔で血糖値を測り、時間の流れで並べたもの。', 'aaha:s13') },
  { term: 'インスリン抵抗性', description: f('インスリンが効きにくい状態。肥満などが原因になります。', 'icc:s2') },
  { term: '糖毒性', description: f('高い血糖が続くこと自体が、インスリンを出すβ細胞を傷めること。', 'icc:s2') },
  {
    term: '寛解',
    description: f(
      'インスリンなどの治療なしで正常な血糖値が保たれている状態。定義は資料で少し違います。',
      'aaha:s9',
      'icc:s3',
    ),
  },
  { term: '間質液', description: f('皮下の細胞のすき間の液。リブレはこの液のブドウ糖を測ります。', 'aaha:s13') },
  {
    term: 'フルクトサミン',
    description: f('おおよそ過去 7〜10 日の平均的な血糖値を反映する血液検査。', 'icc:s6'),
  },
  {
    term: 'ストレス性高血糖',
    description: f('緊張や興奮で一時的に血糖値が上がること。猫では起こりやすいとされています。', 'aaha:s13', 'icc:s6'),
  },
  {
    term: '糖尿病性ケトアシドーシス（DKA）',
    description: f('インスリン不足でケトン体が増え、血液が酸性に傾く、命に関わる状態。', 'aaha:s12'),
  },
  {
    term: 'U-40・U-100・U-300',
    description: f(
      'インスリンの濃度の表示。U-40 と U-100 は、同じ表示の注射器を使います。U-300 はペンでしか投与できません。',
      'aaha:s7',
      'aaha:s11',
    ),
  },
  {
    term: 'SGLT2 阻害薬',
    description: f('尿に糖を出させて血糖を下げる飲み薬。インスリンではありません。', 'aaha:s9', 'aaha:s11'),
  },
  { term: 'ME（代謝エネルギー）', description: f('食事の成分をエネルギーの割合で表すときの基準。', 'aaha:s8') },
  {
    term: 'BCS（ボディコンディションスコア）',
    description: f('体型の評価。5段階と9段階の方式があり、同じ方式で続けて評価します。', 'aaha:s2'),
  },
  {
    term: '先端巨大症（HST）',
    description: f('成長ホルモンが過剰になる病気。インスリンが効きにくい糖尿病の主な原因とされています。', 'icc:s4'),
  },
  {
    term: '蹠行（しょこう）',
    description: f('かかとを地面につけて歩く姿勢。糖尿病の神経障害でみられます。', 'icc:s5'),
  },
]
