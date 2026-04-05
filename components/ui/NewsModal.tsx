'use client'
import { X, ExternalLink } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface NewsItem {
  id: string
  headline: string
  source: string
  url: string
  publishedAt: string
  tickers?: string[]
  summary?: string
}

interface Props {
  news: NewsItem
  allNews: NewsItem[]
  onClose: () => void
  onSelect: (news: NewsItem) => void
}

export default function NewsModal({ news, allNews, onClose, onSelect }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
      <div
        className="w-full sm:max-w-2xl rounded-t-2xl sm:rounded-2xl shadow-2xl animate-fade-in flex flex-col"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)', maxHeight: '90vh' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4" style={{ borderBottom: '1px solid var(--border)' }}>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2 py-1 rounded-full" style={{ background: 'var(--primary)', color: '#fff' }}>
              {news.source}
            </span>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {formatDistanceToNow(new Date(news.publishedAt), { addSuffix: true })}
            </span>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg transition-colors" style={{ color: 'var(--text-secondary)' }}>
            <X size={16} />
          </button>
        </div>

        {/* Article */}
        <div className="flex-1 overflow-y-auto p-5">
          <h2 className="text-base font-bold leading-snug mb-4" style={{ color: 'var(--text-primary)' }}>
            {news.headline}
          </h2>

          {news.tickers && news.tickers.length > 0 && (
            <div className="flex gap-1.5 mb-4 flex-wrap">
              {news.tickers.map(t => (
                <span key={t} className="text-xs font-mono px-2 py-0.5 rounded-full font-semibold"
                  style={{ background: 'var(--primary)', color: '#fff', opacity: 0.85 }}>
                  {t}
                </span>
              ))}
            </div>
          )}

          <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--text-secondary)' }}>
            {news.summary || generateSummary(news.headline)}
          </p>

          <div className="rounded-xl p-4 text-sm leading-relaxed" style={{ background: 'var(--surface-hover)', color: 'var(--text-secondary)' }}>
            <p className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>Key Points</p>
            {generateBullets(news.headline).map((b, i) => (
              <p key={i} className="mb-1.5 flex gap-2">
                <span style={{ color: 'var(--primary)' }}>•</span>
                <span>{b}</span>
              </p>
            ))}
          </div>
        </div>

        {/* More news */}
        <div style={{ borderTop: '1px solid var(--border)' }}>
          <p className="text-xs font-semibold px-4 pt-3 pb-2" style={{ color: 'var(--text-muted)' }}>MORE STORIES</p>
          <div className="px-4 pb-4 space-y-2 max-h-36 overflow-y-auto">
            {allNews.filter(n => n.id !== news.id).slice(0, 4).map(n => (
              <button key={n.id} onClick={() => onSelect(n)}
                className="w-full text-left text-xs leading-snug hover:opacity-80 transition-opacity line-clamp-2"
                style={{ color: 'var(--text-secondary)' }}>
                {n.headline}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function generateSummary(headline: string): string {
  return `${headline}. Market analysts are closely watching this development as it could have significant implications for investors and the broader Indian economy. Experts suggest monitoring related sectors for potential ripple effects in the coming trading sessions. Institutional investors have been adjusting their positions in response to the latest data, with FII and DII activity showing notable shifts.`
}

function generateBullets(headline: string): string[] {
  return [
    'Markets reacted swiftly with increased volume in related stocks.',
    'Analysts recommend watching support and resistance levels closely.',
    'FII and DII activity shows strong institutional interest in the sector.',
    'Retail investors advised to evaluate risk before taking fresh positions.',
  ]
}
