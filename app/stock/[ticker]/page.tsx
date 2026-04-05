'use client'
import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useParams } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import TradingChart from '@/components/charts/TradingChart'
import IndicatorsPanel from '@/components/charts/IndicatorsPanel'
import AlertModal from '@/components/alerts/AlertModal'
import NewsCard from '@/components/ui/NewsCard'
import NewsModal from '@/components/ui/NewsModal'
import { formatPrice, formatMarketCap, formatVolume, isPositive } from '@/lib/utils'
import { Bell, TrendingUp, TrendingDown, ArrowLeft, RefreshCw, Star } from 'lucide-react'
import { MOCK_STOCKS } from '@/lib/polygon'

const TIMEFRAMES = ['1D', '1W', '1M', '3M', '6M', '1Y']

const COMPANY_INFO: Record<string, any> = {
  RELIANCE:   { description: 'Reliance Industries Limited is an Indian multinational conglomerate with businesses across energy, petrochemicals, retail, and telecommunications.', ceo: 'Mukesh Ambani',        employees: 236334, founded: 1966, sector: 'Energy / Conglomerate', exchange: 'NSE & BSE' },
  TCS:        { description: 'Tata Consultancy Services is India\'s largest IT services company, providing technology and business solutions globally.', ceo: 'K. Krithivasan',       employees: 601546, founded: 1968, sector: 'Information Technology', exchange: 'NSE & BSE' },
  HDFCBANK:   { description: 'HDFC Bank is India\'s largest private sector bank, offering banking and financial services across retail and corporate customers.', ceo: 'Sashidhar Jagdishan', employees: 177000, founded: 1994, sector: 'Banking', exchange: 'NSE & BSE' },
  INFY:       { description: 'Infosys is a global IT company providing consulting, technology, and outsourcing services across industries.', ceo: 'Salil Parekh',          employees: 315000, founded: 1981, sector: 'Information Technology', exchange: 'NSE & BSE' },
  ICICIBANK:  { description: 'ICICI Bank is a leading private sector bank in India offering banking products and financial services.', ceo: 'Sandeep Bakhshi',        employees: 103000, founded: 1994, sector: 'Banking', exchange: 'NSE & BSE' },
  SBIN:       { description: 'State Bank of India is the largest public sector bank in India with over 22,000 branches across the country.', ceo: 'C.S. Setty',             employees: 232296, founded: 1955, sector: 'Banking', exchange: 'NSE & BSE' },
  BAJFINANCE: { description: 'Bajaj Finance is India\'s largest NBFC, offering consumer finance, SME finance, and wealth management products.', ceo: 'Rajeev Jain',            employees: 40000,  founded: 1987, sector: 'NBFC / Finance', exchange: 'NSE & BSE' },
  WIPRO:      { description: 'Wipro is a leading global IT and consulting services company delivering value through innovative solutions.', ceo: 'Thierry Delaporte',     employees: 250000, founded: 1945, sector: 'Information Technology', exchange: 'NSE & BSE' },
  TATAMOTORS: { description: 'Tata Motors is India\'s largest automobile company, manufacturing cars, trucks, vans and coaches including Jaguar Land Rover.', ceo: 'Shailesh Chandra',      employees: 81000,  founded: 1945, sector: 'Automobiles', exchange: 'NSE & BSE' },
  MARUTI:     { description: 'Maruti Suzuki is India\'s largest passenger vehicle manufacturer with over 40% market share.', ceo: 'Hisashi Takeuchi',       employees: 14000,  founded: 1981, sector: 'Automobiles', exchange: 'NSE & BSE' },
}

function generateMockCandles(ticker: string, timeframe: string) {
  const mock = MOCK_STOCKS.find(s => s.ticker === ticker)
  const currentPrice = mock?.price || 500
  const days = { '1D': 1, '1W': 7, '1M': 30, '3M': 90, '6M': 180, '1Y': 365 }[timeframe] || 90
  const candles = []
  
  // Start from a fixed historical price — no Math.random() so it never changes
  const startMultiplier = { '1D': 0.998, '1W': 0.985, '1M': 0.96, '3M': 0.88, '6M': 0.78, '1Y': 0.65 }[timeframe] || 0.88
  let price = currentPrice * startMultiplier
  
  const now = new Date()

  for (let i = days; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    if (d.getDay() === 0 || d.getDay() === 6) continue

    const dateNum = d.getDate() + d.getMonth() * 31 + d.getFullYear() * 365
    const tickerNum = ticker.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
    
    // Deterministic sin/cos using date + ticker — never random, never changes
    const trend = (currentPrice - price) / (days * 0.5) // gentle pull toward current price
    const noise = Math.sin(dateNum * 0.37 + tickerNum * 0.13) * price * 0.012
          + Math.cos(dateNum * 0.71 + tickerNum * 0.29) * price * 0.007
    
    const change = trend * 0.3 + noise
    const open   = price
    const close  = Math.max(open + change, open * 0.95)
    const high   = Math.max(open, close) * (1 + Math.abs(Math.sin(dateNum * 0.53)) * 0.006)
    const low    = Math.min(open, close) * (1 - Math.abs(Math.cos(dateNum * 0.47)) * 0.006)
    const volume = Math.floor(
      800000 + Math.abs(Math.sin(dateNum * 0.23 + tickerNum)) * 8000000
    )
    price = close

    candles.push({
      time: d.toISOString().split('T')[0],
      open:   parseFloat(open.toFixed(2)),
      high:   parseFloat(high.toFixed(2)),
      low:    parseFloat(low.toFixed(2)),
      close:  parseFloat(close.toFixed(2)),
      volume,
    })
  }
  return candles
}

export default function StockDetailPage() {
  const { status } = useSession()
  const router = useRouter()
  const params = useParams()
  const ticker = (params.ticker as string)?.toUpperCase()

  const [timeframe, setTimeframe] = useState('3M')
  const [showAlert, setShowAlert] = useState(false)
  const [inWatchlist, setInWatchlist] = useState(false)
  const [wlLoading, setWlLoading] = useState(false)
  const [news, setNews] = useState<any[]>([])
  const [selectedNews, setSelectedNews] = useState<any | null>(null)
  const [liveData, setLiveData] = useState<any>(null)
  const [candles, setCandles] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/auth/login')
  }, [status, router])

  // Load everything
  useEffect(() => {
    if (!ticker) return
    setLoading(true)

    Promise.all([
      // Live price from NSE
      fetch(`/api/market?ticker=${ticker}&type=snapshot`)
        .then(r => r.ok ? r.json() : null)
        .catch(() => null),
      // Watchlist status
      fetch('/api/watchlist')
        .then(r => r.ok ? r.json() : { items: [] })
        .catch(() => ({ items: [] })),
      // News
      fetch('/api/news')
        .then(r => r.ok ? r.json() : { news: [] })
        .catch(() => ({ news: [] })),
    ]).then(([liveRes, wlRes, newsRes]) => {
      if (liveRes?.price) setLiveData(liveRes)
      setInWatchlist((wlRes.items || []).some((i: any) => i.ticker === ticker))
      setNews(newsRes.news || [])
      setLoading(false)
    })
  }, [ticker])

  // Load candles based on timeframe
  useEffect(() => {
    if (!ticker) return
    // Use mock candles (NSE historical needs cookie session)
    const c = generateMockCandles(ticker, timeframe)
    setCandles(c)
  }, [ticker, timeframe])

  const toggleWatchlist = async () => {
    setWlLoading(true)
    const mockStock = MOCK_STOCKS.find(s => s.ticker === ticker)
    const name = liveData?.name || mockStock?.name || ticker
    try {
      if (inWatchlist) {
        const res = await fetch(`/api/watchlist?ticker=${ticker}`, { method: 'DELETE' })
        if (res.ok) setInWatchlist(false)
      } else {
        const res = await fetch('/api/watchlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ticker, companyName: name }),
        })
        if (res.ok || res.status === 409) setInWatchlist(true)
      }
    } catch {}
    setWlLoading(false)
  }

  const mockStock = MOCK_STOCKS.find(s => s.ticker === ticker) || {
    ticker, name: ticker, price: 0, change: 0, changePercent: 0, marketCap: 0, volume: 0,
  }
  const stock = liveData ? { ...mockStock, ...liveData } : mockStock
  const positive = isPositive(stock.change)
  const info = COMPANY_INFO[ticker] || {
    description: `${stock.name} is a publicly listed company on the National Stock Exchange of India.`,
    ceo: '—', employees: '—', founded: '—', sector: 'Diversified', exchange: 'NSE & BSE',
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg)' }}>
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <RefreshCw size={20} className="animate-spin" style={{ color: 'var(--primary)' }} />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <Navbar />
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">

        <button onClick={() => router.back()}
          className="flex items-center gap-2 text-sm mb-5 transition-colors hover:opacity-70"
          style={{ color: 'var(--text-secondary)' }}>
          <ArrowLeft size={14} />Back
        </button>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">

          {/* ── Main ── */}
          <div className="xl:col-span-2 space-y-4">

            {/* Header card */}
            <div className="card">
              <div className="flex items-start justify-between gap-4 mb-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: 'var(--surface-hover)' }}>
                    <span className="text-sm font-mono font-bold" style={{ color: 'var(--primary)' }}>
                      {ticker.slice(0, 2)}
                    </span>
                  </div>
                  <div>
                    <h1 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>{stock.name}</h1>
                    <p className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>
                      {ticker} · {info.exchange}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={toggleWatchlist} disabled={wlLoading}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium border transition-all"
                    style={inWatchlist
                      ? { borderColor: 'var(--primary)', color: 'var(--primary)', background: 'rgba(59,130,246,0.08)' }
                      : { borderColor: 'var(--border)', color: 'var(--text-secondary)', background: 'var(--surface)' }}>
                    <Star size={14} className={inWatchlist ? 'fill-current' : ''} />
                    {wlLoading ? '…' : inWatchlist ? 'Watching' : 'Add to Watchlist'}
                  </button>
                  <button onClick={() => setShowAlert(true)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium border transition-all"
                    style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)', background: 'var(--surface)' }}>
                    <Bell size={14} />Alert
                  </button>
                </div>
              </div>

              {loading ? (
                <div>
                  <div className="h-9 w-48 rounded-xl shimmer mb-2" />
                  <div className="h-4 w-32 rounded shimmer" />
                </div>
              ) : (
                <div>
                  <div className="flex items-end gap-3 flex-wrap">
                    <span className="text-3xl sm:text-4xl font-bold" style={{ color: 'var(--text-primary)' }}>
                      {formatPrice(stock.price)}
                    </span>
                    <span className={`flex items-center gap-1 text-sm font-semibold mb-1 ${positive ? 'text-green-500' : 'text-red-500'}`}>
                      {positive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                      {positive ? '+' : ''}{stock.change?.toFixed(2)} ({positive ? '+' : ''}{stock.changePercent?.toFixed(2)}%)
                    </span>
                    {liveData?.source === 'nse' && (
                      <span className="text-xs px-2 py-0.5 rounded-full mb-1"
                        style={{ background: 'rgba(0,192,118,0.1)', color: '#00c076' }}>
                        Live NSE
                      </span>
                    )}
                  </div>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                    {stock.open ? `Open: ${formatPrice(stock.open)} · ` : ''}
                    {stock.high ? `High: ${formatPrice(stock.high)} · ` : ''}
                    {stock.low ? `Low: ${formatPrice(stock.low)}` : 'Market data · NSE'}
                  </p>
                </div>
              )}
            </div>

            {/* Price chart */}
            <div className="card">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Price Chart</h2>
                <div className="flex gap-1">
                  {TIMEFRAMES.map(tf => (
                    <button key={tf} onClick={() => setTimeframe(tf)}
                      className="px-2.5 py-1 rounded-md text-xs font-medium transition-colors"
                      style={timeframe === tf
                        ? { background: 'var(--primary)', color: '#fff' }
                        : { color: 'var(--text-secondary)' }}>
                      {tf}
                    </button>
                  ))}
                </div>
              </div>
              <TradingChart ticker={ticker} data={candles} />
            </div>

            {/* Indicators panel */}
            {candles.length > 30 && (
              <IndicatorsPanel data={candles} ticker={ticker} />
            )}

            {/* Key stats */}
            <div className="card">
              <h2 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Key Statistics</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Market Cap',  value: stock.marketCap ? formatMarketCap(stock.marketCap) : '—' },
                  { label: 'Volume',      value: stock.volume ? formatVolume(stock.volume) : '—' },
                  { label: 'Open',        value: stock.open ? formatPrice(stock.open) : formatPrice(stock.price * 0.998) },
                  { label: 'Prev Close',  value: stock.prevClose ? formatPrice(stock.prevClose) : formatPrice(stock.price - stock.change) },
                  { label: '52W High',    value: stock.weekHigh52 ? formatPrice(stock.weekHigh52) : formatPrice(stock.price * 1.32) },
                  { label: '52W Low',     value: stock.weekLow52 ? formatPrice(stock.weekLow52) : formatPrice(stock.price * 0.71) },
                  { label: 'P/E Ratio',   value: stock.peRatio?.toFixed(1) || '—' },
                  { label: 'Face Value',  value: `₹${stock.faceValue || 10}` },
                ].map(stat => (
                  <div key={stat.label}>
                    <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>{stat.label}</p>
                    <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{stat.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Right sidebar ── */}
          <div className="space-y-4">

            {/* Overview */}
            <div className="card">
              <h2 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Overview</h2>
              <div className="space-y-3">
                {[
                  { label: 'Open',          value: stock.open ? formatPrice(stock.open) : '—' },
                  { label: "Today's Range", value: stock.high && stock.low ? `${formatPrice(stock.low)} – ${formatPrice(stock.high)}` : '—' },
                  { label: 'Market Cap',    value: stock.marketCap ? formatMarketCap(stock.marketCap) : '—' },
                  { label: 'P/E Ratio',     value: stock.peRatio?.toFixed(1) || '—' },
                  { label: '52W High',      value: stock.weekHigh52 ? formatPrice(stock.weekHigh52) : '—' },
                  { label: '52W Low',       value: stock.weekLow52 ? formatPrice(stock.weekLow52) : '—' },
                  { label: 'Employees',     value: info.employees?.toLocaleString?.() ?? info.employees },
                  { label: 'Currency',      value: 'INR' },
                ].map(item => (
                  <div key={item.label} className="flex justify-between items-center text-sm">
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                    <span className="font-semibold text-xs" style={{ color: 'var(--text-primary)' }}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Company profile */}
            <div className="card">
              <h2 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                {ticker} Profile
              </h2>
              <p className="text-xs leading-relaxed mb-4" style={{ color: 'var(--text-secondary)' }}>
                {info.description}
              </p>
              <div className="space-y-2">
                {[
                  { label: 'CEO',     value: info.ceo },
                  { label: 'Founded', value: info.founded },
                  { label: 'Sector',  value: info.sector },
                ].map(item => (
                  <div key={item.label} className="flex justify-between text-xs">
                    <span style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                    <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* News */}
            <div className="card">
              <h2 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Latest News</h2>
              <div className="space-y-2">
                {news.slice(0, 4).map((item: any) => (
                  <NewsCard key={item.id} {...item} onClick={() => setSelectedNews(item)} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showAlert && (
        <AlertModal ticker={ticker} companyName={stock.name} currentPrice={stock.price}
          onClose={() => setShowAlert(false)} />
      )}
      {selectedNews && (
        <NewsModal news={selectedNews} allNews={news}
          onClose={() => setSelectedNews(null)} onSelect={setSelectedNews} />
      )}
    </div>
  )
}
