import { css } from 'hono/css'

// サイト全体の色・文字・印刷設定。色を変えるときはここの変数を直す。
export const globalStyles = css`
  :-hono-global {
    :root {
      /* 文字と線は、猫の絵の目と輪郭の茶色にそろえる */
      --ink: #33272a;
      --muted: #6b5750;
      --outline: #4a3a33;
      --line: #ded5cf;
      --grid: #ece7e3;
      --shade: #f6f2ef;
      --surface: #ffffff;
      --link: #1f5f8b;
      /* ページの上の空と、猫がいる草の地面 */
      --sky: #cfe9f5;
      --grass: #bfdeb1;
      --grass-dark: #7fb56c;
      /* 主なボタン（茶トラの毛としま）と、知らせの地 */
      --button: #f4a64b;
      --button-shade: #d97f27;
      --notice: #ffe9b0;
      /* グラフのインスリンとメモの印。画面の文に「緑」と書いてある */
      --mark: #2d6a66;
      --band-high: #d4622c;
      --band-in-range: #4c9a67;
      --band-low: #e6b13a;
      --band-hypo: #c43c50;
      /* 薄い背景でも数字が読めるよう、グラフより濃い文字色を使う */
      --low-ink: #855a00;
      --hypo-ink: #ab3044;
      /* 「目標範囲内であった時間」の 100 ずつの段。緑は範囲内、橙〜茶は 300 より上 */
      --step-80-100: #2e6b45;
      --step-101-200: #4c9a67;
      --step-201-300: #93c6a1;
      --step-301-400: #f0a07a;
      --step-401-500: #d4622c;
      --step-501-600: #8a3a16;
      --target-fill: rgba(76, 154, 103, 0.12);
      --ideal-fill: rgba(76, 154, 103, 0.26);
      /* 日内パターンの帯と線（背景の緑の目安と見分けられる青） */
      --pattern-outer: rgba(62, 96, 160, 0.16);
      --pattern-inner: rgba(62, 96, 160, 0.34);
      --pattern-line: #2f4f8c;
      /* ドット絵の縁。四隅が1ドット欠けるよう、上下左右にだけ影を置く */
      --dot-edge: 0 -2px var(--outline), 0 2px var(--outline), -2px 0 var(--outline), 2px 0 var(--outline);
      /* 地面の上のふち。濃い草が4ドットごとに下がる */
      --ground:
        linear-gradient(var(--grass-dark) 0 0) 0 0 / 100% 4px no-repeat,
        repeating-linear-gradient(90deg, var(--grass-dark) 0 8px, transparent 8px 24px) 0 4px / 100% 4px no-repeat,
        var(--grass);
      /* ページの中のまとまりの間 */
      --section-gap: 36px;
      --title-font: 'Hiragino Maru Gothic ProN', var(--font);
      --font: 'Hiragino Sans', 'Hiragino Kaku Gothic ProN', 'Noto Sans JP', 'Yu Gothic', system-ui, sans-serif;
    }
    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }
    html {
      -webkit-text-size-adjust: 100%;
    }
    body {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      margin: 0;
      background: var(--surface);
      color: var(--ink);
      font-family: var(--font);
      font-size: 15px;
      line-height: 1.6;
      font-feature-settings: 'palt';
    }
    a {
      color: var(--link);
      text-underline-offset: 3px;
    }
    [data-scroll-table]:focus-visible {
      outline: 2px solid var(--link);
      outline-offset: -2px;
    }
    table {
      border-collapse: collapse;
    }
    .num {
      font-variant-numeric: tabular-nums;
    }

    @page {
      size: A4 portrait;
      margin: 10mm;
    }
    @media print {
      :root {
        --section-gap: 14px;
      }
      body {
        display: block;
        min-height: 0;
        background: #fff;
        font-size: 12px;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .no-print {
        display: none !important;
      }
    }
  }
`
