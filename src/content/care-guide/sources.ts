// ケアガイドの出典（文章のデータ）。URL は実際に開いて内容を確認できたものだけを書く。
import type { Source } from '../../features/care-guide/model'

/** 中身を資料と照らし合わせた日（YYYY-MM-DD）。照らし合わせ直したときに、使う人が決めて書き換える */
export const CHECKED_ON = '2026-12-19'

const AAHA_BASE = 'https://www.aaha.org/resources/2026-aaha-diabetes-management-guidelines-for-cats'
const AAHA_PDF = 'https://pages.aaha.org/hubfs/Guidelines%20PDFs/2026%20Cat%20Diabetes'
const ICC_BASE = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12612538'

export const SOURCES = {
  aaha: {
    title: '2026 AAHA Diabetes Management Guidelines for Cats',
    short: 'AAHA 2026',
    citation:
      'Bugbee A, Rucinsky R, Alvarez E, Cook A, Lathan P, Panning C. J Am Anim Hosp Assoc 2026;62(3):65–93. doi:10.5326/JAAHA-MS-7572',
    published: '2026年5月（JAAHA 62巻3号）',
    updated: 'AAHA のページに更新日の表示なし',
    corrigendum:
      'あり（AAHA のガイドラインのページと JAAHA の論文ページに記載）。表7.1 のグラルギン U-100 の最低値までの時間と効き目が続く時間は、前の版の値が残っていたため 5〜6 時間・11〜12 時間に訂正された。ケアガイドの表は、表7.1 をもとにしていない',
    url: `${AAHA_BASE}/`,
    parts: {
      s2: { label: '第2章 猫の糖尿病に気づく', url: `${AAHA_BASE}/section-2-recognizing-dm-in-cats/` },
      s4: {
        label: '第4章 新たに診断された猫の評価',
        url: `${AAHA_BASE}/section-4-evaluating-newly-diagnosed-diabetic-cats/`,
      },
      s7: {
        label: '第7章 インスリン治療とモニタリング',
        url: `${AAHA_BASE}/section-7-insulin-treatment-and-monitoring/`,
      },
      t71: { label: '表7.1 インスリンの製品（PDF）', url: `${AAHA_PDF}/DiabetesCatsGL_Table7.1.pdf` },
      s8: { label: '第8章 食事管理', url: `${AAHA_BASE}/section-8-dietary-management/` },
      s9: { label: '第9章 糖尿病の寛解', url: `${AAHA_BASE}/section-9-diabetic-remission/` },
      s10: {
        label: '第10章 うまくいかないときの確認',
        url: `${AAHA_BASE}/section-10-troubleshooting-in-diabetic-cats/`,
      },
      s11: { label: '第11章 飼い主への説明', url: `${AAHA_BASE}/section-11-client-education/` },
      s12: { label: '第12章 糖尿病性ケトアシドーシス', url: `${AAHA_BASE}/section-12-diabetic-ketoacidosis-in-cats/` },
      s13: { label: '第13章 血糖のモニタリング', url: `${AAHA_BASE}/section-13-glucose-monitoring/` },
      s15: {
        label: '第15章 低血糖の対応のアルゴリズム（図15.1、獣医師向け）',
        url: `${AAHA_PDF}/DiabetesCatsGL_Figure15.1.pdf`,
      },
      faq: { label: 'よくある質問（FAQ）', url: `${AAHA_BASE}/2026-aaha-diabetes-management-guidelines-faqs-cats/` },
      sheet: { label: 'Guidelines at a Glance（3-2-1 シート）', url: `${AAHA_PDF}/DiabetesCatsGL_321Sheet.pdf` },
      pubmed: { label: 'PubMed の書誌情報（PMID 42014100）', url: 'https://pubmed.ncbi.nlm.nih.gov/42014100/' },
    },
  },
  icc: {
    title: '2025 iCatCare consensus guidelines on the diagnosis and management of diabetes mellitus in cats',
    short: 'iCatCare 2025',
    citation:
      'Taylor S, Cannon M, Church D, Fleeman L, Fracassi F, Gilor C, Mott J, Niessen S. J Feline Med Surg 2025;27. doi:10.1177/1098612X251399103',
    published: '2025年（J Feline Med Surg 27巻）',
    updated: '—',
    corrigendum: 'なし（2026年12月19日に PubMed の記録で確認）',
    url: `${ICC_BASE}/`,
    license: {
      name: 'CC BY-NC 4.0（クリエイティブ・コモンズ 表示 - 非営利 4.0 国際）',
      url: 'https://creativecommons.org/licenses/by-nc/4.0/deed.ja',
      changes:
        'このガイドでは、英語の本文のうちここに挙げた章の内容を、日本語で短くまとめ直して使っています。原文をそのまま訳したものではありません。「インスリンの作用」の表は、表3 からおもな5種類を選び、製品の例・効き目の長さ・濃度を日本語にしました。打つ回数と説明の欄は省いています。',
    },
    note: '本文と、付録の飼い主向けガイドは、PubMed Central で公開されている全文で確認。',
    parts: {
      s2: { label: '病態と原因（Pathogenesis and aetiology）', url: `${ICC_BASE}/#section6-1098612X251399103` },
      s3: { label: '寛解と再発（Diabetic remission and relapse）', url: `${ICC_BASE}/#section9-1098612X251399103` },
      s4: {
        label: 'インスリンの効きを悪くする原因（Hypersomatotropism and other causes of insulin resistance）',
        url: `${ICC_BASE}/#section13-1098612X251399103`,
      },
      s5: { label: '症状（Clinical signs）', url: `${ICC_BASE}/#section21-1098612X251399103` },
      s6: { label: '診断（Diagnosis）', url: `${ICC_BASE}/#section22-1098612X251399103` },
      s8: { label: '飼い主とのコミュニケーション', url: `${ICC_BASE}/#section25-1098612X251399103` },
      insulin: {
        label: 'インスリン治療（Management of the cat with diabetes mellitus: insulin therapy）',
        url: `${ICC_BASE}/#section26-1098612X251399103`,
      },
      t3: { label: '表3 インスリンの種類（Table 3）', url: `${ICC_BASE}/#table3-1098612X251399103` },
      feeding: {
        label: 'インスリンと食事のタイミング（Timing of insulin in relation to feeding）',
        url: `${ICC_BASE}/#section29-1098612X251399103`,
      },
      monitoring: {
        label: 'モニタリング（Monitoring the cat with diabetes mellitus）',
        url: `${ICC_BASE}/#section47-1098612X251399103`,
      },
      complications: {
        label: '合併症（Complications in the management of diabetes mellitus）',
        url: `${ICC_BASE}/#section57-1098612X251399103`,
      },
      guide: {
        label: '飼い主向けガイド（付録の PDF。Managing the diabetic cat: a guide for caregivers）',
        url: `${ICC_BASE}/#section69-1098612X251399103`,
      },
    },
  },
} as const satisfies Record<string, Source>
