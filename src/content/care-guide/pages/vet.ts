import { f } from '../../../features/care-guide/model'
import type { Topic } from '../../../features/care-guide/model'
import { HYPOGLYCEMIA_SIGNS } from '../signs'

export const beforeVisitTopic: Topic = {
  slug: 'before-visit',
  title: '診察前の確認事項',
  summary: '聞きたいことのチェックリストと、相談してよいこと',
  articles: [
    {
      slug: 'questions',
      title: '質問チェックリスト',
      conclusion: '診察の前に、聞きたいことを書き出しておきます。',
      know: [
        'インスリンの正式な製品名と濃度（U-100 など）は？',
        '1回の量は何単位？（「1目盛」は何単位にあたる？）',
        '注射器はどれを使う？（容量・目盛りの刻み）',
        '朝・夜の時刻と、食事との順番は？',
        '食べなかった・吐いた・打ち忘れたときはどうする？',
        '低血糖のサインが出たら、家で何をして、どこに連絡する？',
        '量を変えるのはどんなとき？（飼い主が判断してよい場合はある？）',
        'リブレの値が低い・高いとき、連絡する目安は？',
        '次の診察はいつ？そのとき何を見る？',
      ],
      care: [
        f(
          'iCatCare は、飼い主と獣医療チームがチームとして治療に取り組むこと、心配や続けにくい事情を話し合うことを重視しています。',
          'icc:s8',
        ),
      ],
      related: ['vet/before-visit/consult'],
    },
    {
      slug: 'consult',
      title: '獣医師に相談したい事項',
      conclusion: f(
        '治療が落ち着くまで数週間〜数か月かかることがあります。生活の変化や負担も、相談してよいことに挙げられています。',
        'aaha:s11',
      ),
      know: [
        f('インスリンは1日2回のことが多く、必要な量は時間とともに変わるので、通院が増えることがあります。', 'aaha:s11'),
        f('家でのモニタリングは、病院での診察の代わりにはなりません。', 'aaha:s11'),
        f(
          '治療の長い目で見た目標は症状をなくすことで、寛解はよい目標ですが一番の目的ではないとされています。',
          'aaha:s11',
        ),
        f('世話をする人の疲れや、生活の質への影響も、話し合う対象に挙げられています。', 'aaha:s11'),
      ],
      care: [f('費用・時間・注射の難しさなど、続けにくいことがあれば早めに相談します。', 'icc:s8')],
      related: ['vet/before-visit/questions', 'learn/remission/definition'],
    },
  ],
}

export const visitInfoTopic: Topic = {
  slug: 'visit-info',
  title: '診察時の共有情報',
  summary: '血糖値の推移、インスリンの投与状況、食事・体調の変化と、それぞれをこのサイトのどのページで見られるか',
  articles: [
    {
      slug: 'glucose',
      title: '診察で見せる血糖値の記録',
      onSearchPage: true,
      signs: HYPOGLYCEMIA_SIGNS,
      conclusion: f(
        '血糖値は1回の値ではなく、数日〜2週間の流れで判断します。ただし、低い値が出たときは、1回でも動物病院に相談します。',
        'aaha:faq',
        'icc:monitoring',
      ),
      know: [
        f(
          'リブレのデータは 2〜3 日分でも役に立ち、従来の血糖曲線より多くの情報が得られるとされています。',
          'aaha:s11',
          'aaha:s7',
        ),
        f(
          'AAHA は、猫のふだんの確認の方法として、病院で測る血糖曲線を勧めていません。診察が要らないという意味ではなく、落ち着いたあとも 6〜12 か月ごとの診察を勧めています。',
          'aaha:s7',
          'aaha:s13',
        ),
        f(
          '血糖値といっしょに、症状と体重の変化も伝えます。治療がうまくいっているかは、まず症状と体重で見るとされています。',
          'aaha:s13',
          'aaha:faq',
        ),
      ],
      care: [
        'このサイトでは、選んだ期間の流れをダッシュボード・日内パターン・週別サマリで見られます。紙にするときは、それぞれのページを印刷します。',
      ],
      askVet: ['どの期間の記録を見せるとよいか', '低い値や高い値が出たとき、いつ連絡するか'],
      links: [
        { href: '/', label: 'ダッシュボードを開く' },
        { href: '/pattern', label: '日内パターンを開く' },
      ],
      related: ['daily/glucose/curve', 'vet/visit-info/insulin-log'],
    },
    {
      slug: 'insulin-log',
      title: 'インスリン投与状況',
      conclusion: f(
        'いつ・何単位打ったか、打てなかった回があるかを伝えます。家族で記録に印をつけると、打ち忘れや二重の注射を防げます。',
        'aaha:s10',
      ),
      know: [
        f(
          'うまくいかないときは、保管と混ぜ方、注射器が濃度に合っているか、ペンの空打ち、開封からの期間、打ち方が確認されます。',
          'aaha:s10',
        ),
        f('リブレのメモ機能に、インスリンを打った時刻を残せます。', 'aaha:s13'),
      ],
      care: ['リブレに付けたインスリンと食事の記録は、「投与と食事の記録」に1日1行で並びます。'],
      links: [{ href: '/doses', label: '投与と食事の記録を開く' }],
      related: ['daily/insulin/before', 'vet/visit-info/food-condition'],
    },
    {
      slug: 'food-condition',
      title: '食事・体調の変化',
      conclusion: f(
        'フードの種類・量・時刻、食事の変更、新しい薬やサプリメントは、診察で確認される項目です。',
        'aaha:s10',
      ),
      know: [
        f(
          '治療がうまくいっているかは、まず症状と体重の変化で見ます。血糖の数値は、それを補う情報とされています。',
          'aaha:s13',
          'aaha:faq',
        ),
        f('24 時間の飲水量は、症状の落ち着き具合の目安になります。', 'aaha:s11'),
        f('嘔吐などの出来事は、リブレのメモにも残せます。', 'aaha:s13'),
      ],
      care: ['リブレのメモに残した出来事は、履歴に出ます。'],
      links: [{ href: '/history', label: '履歴を開く' }],
      related: ['daily/observation/appetite', 'daily/observation/weight'],
    },
  ],
}
