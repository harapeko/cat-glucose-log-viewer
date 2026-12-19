import type { Child } from 'hono/jsx'

/** 全ページと最初のページで共通の head。children には、そのページだけのもの（script・style など）を入れる */
export const Head = ({ title, children }: { title: string; children?: Child }) => (
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{title}</title>
    {children}
  </head>
)
