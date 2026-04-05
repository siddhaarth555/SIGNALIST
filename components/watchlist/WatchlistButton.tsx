'use client'
import { useState } from 'react'
import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
  ticker: string
  companyName: string
  initialAdded?: boolean
}

export default function WatchlistButton({ ticker, companyName, initialAdded = false }: Props) {
  const [added, setAdded] = useState(initialAdded)
  const [loading, setLoading] = useState(false)

  const toggle = async () => {
    setLoading(true)
    try {
      if (added) {
        await fetch(`/api/watchlist?ticker=${ticker}`, { method: 'DELETE' })
        setAdded(false)
      } else {
        await fetch('/api/watchlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ticker, companyName }),
        })
        setAdded(true)
      }
    } catch {}
    setLoading(false)
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={cn(
        'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all border',
        added
          ? 'bg-primary/10 border-primary/30 text-primary hover:bg-red/10 hover:border-red/30 hover:text-red'
          : 'bg-surface border-border text-textSecondary hover:border-borderHover hover:text-textPrimary'
      )}
    >
      <Star size={14} className={added ? 'fill-primary text-primary' : ''} />
      {added ? 'Watching' : 'Add to Watchlist'}
    </button>
  )
}
