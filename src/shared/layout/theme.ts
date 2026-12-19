import { css } from 'hono/css'

// サイト全体の色・文字・印刷設定。色を変えるときはここの変数を直す。
export const globalStyles = css`
  :-hono-global {
    :root {
      --ink: #1f2a30;
      --muted: #58666e;
      --line: #eadfd2;
      --grid: #f0ebe4;
      --bg: #fdf8ef;
      --surface: #ffffff;
      --accent: #2d6a66;
      --accent-soft: #e3efed;
      /* ページの下の、猫が手をかける板。README の絵と同じ色 */
      --wood: #f9e8cf;
      --wood-edge: #d7a56c;
      --paw: #b98a6a;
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
      --radius: 16px;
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
      background: var(--bg);
      color: var(--ink);
      font-family: var(--font);
      font-size: 15px;
      line-height: 1.6;
      font-feature-settings: 'palt';
    }
    a {
      color: var(--accent);
    }
    [data-scroll-table]:focus-visible {
      outline: 2px solid var(--accent);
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
