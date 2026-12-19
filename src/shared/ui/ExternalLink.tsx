/** 外のサイトへのリンク（別のタブで開く。記録の中身は送らない） */
export const ExternalLink = ({ href, label }: { href: string; label: string }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {label}
  </a>
)
