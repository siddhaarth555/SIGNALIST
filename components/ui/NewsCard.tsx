import { formatDistanceToNow } from 'date-fns'

interface Props {
  headline: string
  source: string
  url: string
  publishedAt: string
  tickers?: string[]
  onClick?: () => void
}

export default function NewsCard({ headline, source, publishedAt, tickers, onClick }: Props) {
  const timeAgo = formatDistanceToNow(new Date(publishedAt), { addSuffix: true })
  return (
    <div
      onClick={onClick}
      className={`p-3 rounded-xl transition-all ${onClick ? 'cursor-pointer hover:opacity-80' : 'cursor-default'}`}
      style={{ background: 'var(--surface-hover)', border: '1px solid var(--border)' }}
    >
      <p className="text-sm leading-snug mb-2 line-clamp-2" style={{ color: 'var(--text-primary)' }}>
        {headline}
      </p>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium" style={{ color: 'var(--primary)' }}>{source}</span>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>· {timeAgo}</span>
        </div>
        {tickers && tickers.length > 0 && (
          <div className="flex gap-1">
            {tickers.slice(0, 2).map(t => (
              <span key={t} className="text-xs font-mono px-1.5 py-0.5 rounded text-white"
                style={{ background: 'var(--primary)', opacity: 0.8, fontSize: '10px' }}>
                {t}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
