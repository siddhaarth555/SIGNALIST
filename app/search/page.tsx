'use client'
import { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import { Search, TrendingUp, TrendingDown, Star, RefreshCw } from 'lucide-react'
import { MOCK_STOCKS } from '@/lib/polygon'
import { formatPrice, isPositive } from '@/lib/utils'
import { cn } from '@/lib/utils'

export default function SearchPage() {
  const { status } = useSession()
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<any[]>([])
  const [searching, setSearching] = useState(false)
  const [watchlistTickers, setWatchlistTickers] = useState<string[]>([])
  const debounceRef = useRef<NodeJS.Timeout>()

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/auth/login')
  }, [status, router])

  useEffect(() => {
    fetch('/api/watchlist').then(r => r.json()).then(d => {
      setWatchlistTickers((d.items || []).map((i: any) => i.ticker))
    })
  }, [])

  useEffect(() => {
    clearTimeout(debounceRef.current)
    if (!query.trim()) { setResults([]); return }
    debounceRef.current = setTimeout(async () => {
      setSearching(true)
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
        const data = await res.json()
        setResults(data.results || [])
      } catch {}
      setSearching(false)
    }, 300)
  }, [query])

  const toggleWatchlist = async (ticker: string, name: string) => {
    if (watchlistTickers.includes(ticker)) {
      await fetch(`/api/watchlist?ticker=${ticker}`, { method: 'DELETE' })
      setWatchlistTickers(prev => prev.filter(t => t !== ticker))
    } else {
      await fetch('/api/watchlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticker, companyName: name }),
      })
      setWatchlistTickers(prev => [...prev, ticker])
    }
  }

  const displayStocks = query.trim() ? results : MOCK_STOCKS.map(s => ({ ticker: s.ticker, name: s.name }))

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-xl font-bold mb-6">Search Stocks</h1>

        {/* Search input */}
        <div className="relative mb-8">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-textSecondary" />
          <input
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search by company name or ticker symbol…"
            className="w-full bg-surface border border-border rounded-xl pl-10 pr-4 py-4 text-sm text-textPrimary placeholder-textMuted outline-none focus:border-borderHover transition-colors"
          />
          {searching && (
            <RefreshCw size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-textSecondary animate-spin" />
          )}
        </div>

        {/* Trending label */}
        {!query.trim() && (
          <p className="text-xs text-textSecondary mb-4 uppercase tracking-wider font-medium">Trending</p>
        )}

        {/* Results */}
        <div className="space-y-2">
          {displayStocks.map((stock: any) => {
            const marketData = MOCK_STOCKS.find(s => s.ticker === stock.ticker)
            const inWL = watchlistTickers.includes(stock.ticker)
            return (
              <div
                key={stock.ticker}
                className="flex items-center justify-between bg-surface border border-border rounded-xl px-4 py-4 hover:border-borderHover transition-all group"
              >
                <div
                  className="flex items-center gap-4 flex-1 cursor-pointer"
                  onClick={() => router.push(`/stock/${stock.ticker}`)}
                >
                  <div className="w-10 h-10 bg-surfaceHover rounded-xl flex items-center justify-center">
                    <span className="text-xs font-mono font-bold text-primary">{stock.ticker.slice(0, 2)}</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium">{stock.name}</p>
                    <p className="text-xs font-mono text-textSecondary">{stock.ticker}</p>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  {marketData && (
                    <div className="text-right hidden sm:block">
                      <p className="text-sm font-semibold">{formatPrice(marketData.price)}</p>
                      <p className={cn('text-xs flex items-center justify-end gap-1', isPositive(marketData.change) ? 'text-green' : 'text-red')}>
                        {isPositive(marketData.change) ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                        {isPositive(marketData.change) ? '+' : ''}{marketData.changePercent.toFixed(2)}%
                      </p>
                    </div>
                  )}
                  <button
                    onClick={() => toggleWatchlist(stock.ticker, stock.name)}
                    className={cn(
                      'p-2 rounded-lg transition-colors',
                      inWL ? 'text-primary' : 'text-textMuted hover:text-textSecondary'
                    )}
                  >
                    <Star size={16} className={inWL ? 'fill-primary' : ''} />
                  </button>
                </div>
              </div>
            )
          })}

          {query.trim() && results.length === 0 && !searching && (
            <div className="text-center py-12 text-textSecondary">
              <Search size={32} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">No results for "{query}"</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
