'use client'
import { useEffect, useState, useCallback, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import MarketChart from '@/components/charts/MarketChart'
import StockTable from '@/components/ui/StockTable'
import NewsCard from '@/components/ui/NewsCard'
import NewsModal from '@/components/ui/NewsModal'
import { formatPrice, isPositive } from '@/lib/utils'
import { TrendingUp, TrendingDown, RefreshCw, Clock } from 'lucide-react'
import { MOCK_STOCKS } from '@/lib/polygon'

const INDICES = [
  { name: 'NIFTY 50',   base: 24198.85, seed: 1 },
  { name: 'SENSEX',     base: 79802.14, seed: 2 },
  { name: 'BANK NIFTY', base: 52134.40, seed: 3 },
]
const TABS = ['Indices', 'Stocks', 'ETFs', 'F&O', 'Bonds', 'MF']
const CITIES = ['National', 'Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad']

const NATIONAL_NEWS = [
  { id: '1', headline: 'RBI keeps repo rate unchanged at 6.5% for seventh consecutive time amid inflation concerns', source: 'Economic Times', url: '#', publishedAt: new Date(Date.now() - 3600000).toISOString(), tickers: ['HDFCBANK', 'SBIN'], summary: 'The Reserve Bank of India monetary policy committee voted unanimously to hold rates steady, citing a need to monitor inflation trajectory before making any adjustments. Governor Shaktikanta Das emphasised the committee remains focused on withdrawing accommodation to ensure inflation progressively aligns with the 4% target.' },
  { id: '2', headline: 'Reliance Industries Q3 results: Net profit rises 11% to ₹21,930 crore, beats Street estimates', source: 'Mint', url: '#', publishedAt: new Date(Date.now() - 7200000).toISOString(), tickers: ['RELIANCE'], summary: 'Reliance Industries reported strong quarterly earnings driven by robust performance in its Jio Platforms and retail divisions, more than offsetting some weakness in the oil-to-chemicals segment amid global crude volatility.' },
  { id: '3', headline: 'Nifty 50 crosses 24,000 as FII inflows surge ₹12,000 Cr in single session', source: 'Business Standard', url: '#', publishedAt: new Date(Date.now() - 10800000).toISOString(), tickers: ['TCS', 'INFY'], summary: 'Foreign institutional investors turned significant buyers in Indian equities, pushing benchmark indices to record highs. IT and banking sectors led the rally as global risk appetite improved following softer-than-expected US inflation data.' },
  { id: '4', headline: 'TCS wins $1.5 billion deal with UK government for digital transformation', source: 'NDTV Profit', url: '#', publishedAt: new Date(Date.now() - 14400000).toISOString(), tickers: ['TCS'], summary: 'Tata Consultancy Services secured one of its largest single contracts in Europe, a multi-year engagement to modernise the UK government digital infrastructure. The deal signals continued momentum in government IT outsourcing globally.' },
  { id: '5', headline: 'Bajaj Finance reports 28% YoY AUM growth; GNPA stable at 1.1%', source: 'Financial Express', url: '#', publishedAt: new Date(Date.now() - 18000000).toISOString(), tickers: ['BAJFINANCE'], summary: 'Bajaj Finance continues its strong growth trajectory with record disbursements and stable asset quality. Consumer lending demand remains robust across urban India, management guided for continued 25–28% growth in the coming quarters.' },
  { id: '6', headline: 'SEBI tightens F&O rules: Weekly expiry limited to one index per exchange', source: 'Moneycontrol', url: '#', publishedAt: new Date(Date.now() - 21600000).toISOString(), tickers: [], summary: 'SEBI announced sweeping reforms to the futures and options segment aimed at reducing speculative retail participation. The regulator also increased contract sizes and margin requirements to filter out undercapitalised traders.' },
  { id: '7', headline: 'India GDP growth forecast raised to 7.2% for FY25 by IMF on domestic demand', source: 'Reuters India', url: '#', publishedAt: new Date(Date.now() - 25200000).toISOString(), tickers: [], summary: 'The IMF upgraded India GDP forecast citing resilient domestic demand, strong services exports and government capital expenditure. India remains the fastest-growing major economy globally for the third consecutive year.' },
  { id: '8', headline: 'Adani stocks rally as Hindenburg impact fades; MSCI retains index weightage', source: 'Moneycontrol', url: '#', publishedAt: new Date(Date.now() - 28800000).toISOString(), tickers: ['ADANIENT'], summary: 'Adani group companies have recovered significantly as global index providers retained their weighting and institutional confidence returned. The group has also completed several asset monetisation deals strengthening its balance sheet.' },
]

const LOCAL_NEWS: Record<string, typeof NATIONAL_NEWS> = {
  Mumbai: [
    { id: 'l1', headline: 'BSE Sensex futures open flat ahead of RBI policy announcement today', source: 'Mumbai Mirror', url: '#', publishedAt: new Date(Date.now() - 1800000).toISOString(), tickers: [], summary: 'Traders in Dalal Street are cautious ahead of the RBI monetary policy decision. Options data shows highest open interest at 24,000 CE and 23,500 PE indicating a tight range is expected.' },
    { id: 'l2', headline: 'GIFT City IFSC sees record ₹8,000 Cr in daily derivatives volume this March', source: 'Business Line', url: '#', publishedAt: new Date(Date.now() - 5400000).toISOString(), tickers: [], summary: 'India international financial hub at GIFT City continues to attract global participants with record trading volumes, boosted by new product launches and expanded market hours.' },
    { id: 'l3', headline: 'Dalal Street sees 42 new fund offers in February as retail MF inflows hit ₹21,000 Cr', source: 'Hindu Business Line', url: '#', publishedAt: new Date(Date.now() - 9000000).toISOString(), tickers: [], summary: 'Mutual fund industry saw strong retail participation through SIPs as markets remained near all-time highs, with equity funds receiving the bulk of new inflows.' },
  ],
  Delhi: [
    { id: 'l4', headline: 'Union Budget capex boost to ₹11.11 lakh crore; infra stocks rally in Delhi trade', source: 'Hindustan Times', url: '#', publishedAt: new Date(Date.now() - 3600000).toISOString(), tickers: ['LT', 'NTPC'], summary: 'Government increased capital expenditure significantly in the interim budget, boosting infrastructure and power sector stocks. L&T, NTPC and IRFC saw the strongest buying from institutional investors.' },
    { id: 'l5', headline: 'Delhi-NCR startup funding rises 18% in Q1 2025 with 3 new unicorns', source: 'Economic Times Delhi', url: '#', publishedAt: new Date(Date.now() - 7200000).toISOString(), tickers: [], summary: 'The National Capital Region continues to be a major startup hub with three new unicorns emerging in fintech, healthtech and deeptech sectors during the first quarter.' },
  ],
  Bangalore: [
    { id: 'l6', headline: 'Infosys, Wipro set up AI centres of excellence in Bengaluru; 5,000 jobs expected', source: 'Deccan Herald', url: '#', publishedAt: new Date(Date.now() - 7200000).toISOString(), tickers: ['INFY', 'WIPRO'], summary: 'India IT majors are doubling down on artificial intelligence investments in Bengaluru as global demand for GenAI services accelerates. Both companies plan to reskill over 50,000 employees in AI-related technologies.' },
    { id: 'l7', headline: 'Bengaluru tech corridor sees 12 new MNC R&D centres in FY25, creating 18,000 jobs', source: 'Times of India Bangalore', url: '#', publishedAt: new Date(Date.now() - 12600000).toISOString(), tickers: [], summary: 'The Electronic City and Whitefield corridors continue to attract major multinational corporations setting up their largest R&D operations outside their home countries.' },
  ],
  Chennai: [
    { id: 'l8', headline: 'Tata Motors EV plant in Chennai to double capacity; ₹4,000 Cr investment announced', source: 'The Hindu', url: '#', publishedAt: new Date(Date.now() - 9000000).toISOString(), tickers: ['TATAMOTORS'], summary: 'Tata Motors is expanding its electric vehicle manufacturing footprint in Tamil Nadu as domestic EV demand surges beyond all forecasts. The new plant will have capacity for 200,000 EVs annually.' },
    { id: 'l9', headline: 'Chennai port handles record container volume in FY25 driven by export surge', source: 'New Indian Express', url: '#', publishedAt: new Date(Date.now() - 14400000).toISOString(), tickers: [], summary: 'The Chennai port registered its highest-ever container throughput on the back of strong export demand from the auto components and electronics sectors.' },
  ],
  Hyderabad: [
    { id: 'l10', headline: "Dr Reddy's gets USFDA approval for key generic drug; stock up 3% in early trade", source: 'Telangana Today', url: '#', publishedAt: new Date(Date.now() - 4500000).toISOString(), tickers: ['DRREDDY'], summary: "Dr Reddy's Laboratories received clearance from the US Food and Drug Administration for a high-value generic oncology formulation, opening up a market estimated at $450 million annually." },
    { id: 'l11', headline: 'Hyderabad pharma cluster attracts ₹6,200 Cr investment in 2024–25 fiscal year', source: 'Hans India', url: '#', publishedAt: new Date(Date.now() - 18000000).toISOString(), tickers: ['SUNPHARMA', 'CIPLA'], summary: 'The Genome Valley and HITECH City pharma hubs in Hyderabad continue to attract large-scale manufacturing and R&D investments from both domestic and global pharmaceutical companies.' },
  ],
}

function getLiveIndex(base: number, seed: number) {
  const now = new Date()
  const t = now.getHours() * 60 + now.getMinutes()
  const val = base + Math.sin(t * 0.04 + seed) * base * 0.008 + Math.cos(t * 0.07 + seed * 2) * base * 0.004
  const change = val - base
  return {
    value: parseFloat(val.toFixed(2)),
    change: parseFloat(change.toFixed(2)),
    changePercent: parseFloat(((change / base) * 100).toFixed(2)),
  }
}

export default function DashboardPage() {
  const { status } = useSession()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState('Stocks')
  const [newsTab, setNewsTab] = useState('National')
  const [stocks, setStocks] = useState(MOCK_STOCKS)
  const [indices, setIndices] = useState(INDICES.map(i => ({ ...i, ...getLiveIndex(i.base, i.seed) })))
  const [watchlist, setWatchlist] = useState<any[]>([])
  const [selectedNews, setSelectedNews] = useState<any | null>(null)
  const [lastUpdated, setLastUpdated] = useState(new Date())
  const [chartKey, setChartKey] = useState(0)
  const intervalRef = useRef<NodeJS.Timeout>()

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/auth/login')
  }, [status, router])

  useEffect(() => {
    fetch('/api/watchlist').then(r => r.json()).then(d => setWatchlist(d.items || [])).catch(() => {})
  }, [])

  const refreshPrices = useCallback(async () => {
    try {
      const res = await fetch('/api/prices')
      const data = await res.json()
      if (data.prices?.length) {
        setStocks(data.prices)
        setIndices(INDICES.map(i => ({ ...i, ...getLiveIndex(i.base, i.seed) })))
        setLastUpdated(new Date())
        setChartKey(k => k + 1)
      }
    } catch {}
  }, [])

  useEffect(() => {
    refreshPrices()
    intervalRef.current = setInterval(refreshPrices, 30000)
    return () => clearInterval(intervalRef.current)
  }, [refreshPrices])

  const localNews = newsTab === 'National' ? NATIONAL_NEWS : (LOCAL_NEWS[newsTab] || [])
  const allNews = [...NATIONAL_NEWS, ...Object.values(LOCAL_NEWS).flat()]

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

        {/* Live indicator */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Live · auto-refreshes every 30s</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
            <Clock size={11} />
            {lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            <button onClick={refreshPrices} className="ml-1 p-1 rounded hover:opacity-70 transition-opacity" title="Refresh now">
              <RefreshCw size={11} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">

          {/* ── Left ── */}
          <div className="xl:col-span-2 space-y-4 sm:space-y-6">

            {/* Market summary card */}
            <div className="card">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <h2 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Market Summary</h2>
                <div className="flex gap-1 flex-wrap">
                  {TABS.map(t => (
                    <button key={t} onClick={() => { setActiveTab(t); setChartKey(k => k + 1) }}
                      className="px-2.5 py-1 rounded-md text-xs transition-colors"
                      style={activeTab === t
                        ? { background: 'var(--primary)', color: '#fff' }
                        : { color: 'var(--text-secondary)' }}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <MarketChart key={`${chartKey}-${activeTab}`} height={180} tab={activeTab} />

              {/* Live indices */}
              <div className="flex gap-2 mt-4 flex-wrap">
                {indices.map(idx => (
                  <div key={idx.name} className="flex-1 min-w-[130px] rounded-xl px-3 py-2"
                    style={{ background: 'var(--surface-hover)' }}>
                    <span className="text-xs block mb-0.5" style={{ color: 'var(--text-secondary)' }}>{idx.name}</span>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                        {idx.value.toLocaleString('en-IN')}
                      </span>
                      <span className={`text-xs font-medium flex items-center gap-0.5 ${isPositive(idx.change) ? 'text-green-500' : 'text-red-500'}`}>
                        {isPositive(idx.change) ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                        {isPositive(idx.change) ? '+' : ''}{idx.changePercent.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stocks table */}
            <div className="card overflow-x-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Top NSE Stocks</h2>
                <button onClick={() => router.push('/search')} className="text-xs hover:underline" style={{ color: 'var(--primary)' }}>
                  View all
                </button>
              </div>
              <StockTable stocks={stocks} />
            </div>
          </div>

          {/* ── Right ── */}
          <div className="space-y-4 sm:space-y-6">

            {/* Watchlist */}
            <div className="card">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Watchlist</h2>
                <button onClick={() => router.push('/watchlist')} className="text-xs hover:underline" style={{ color: 'var(--primary)' }}>
                  Manage
                </button>
              </div>
              {watchlist.length === 0 ? (
                <div className="text-center py-6">
                  <p className="text-xs mb-2" style={{ color: 'var(--text-secondary)' }}>No stocks added yet</p>
                  <button onClick={() => router.push('/search')} className="text-xs hover:underline" style={{ color: 'var(--primary)' }}>
                    Search and add stocks →
                  </button>
                </div>
              ) : (
                <div className="space-y-1">
                  {watchlist.slice(0, 6).map((item: any) => {
                    const stock = stocks.find(s => s.ticker === item.ticker)
                    return (
                      <div key={item._id} onClick={() => router.push(`/stock/${item.ticker}`)}
                        className="flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-opacity hover:opacity-70"
                        style={{ background: 'var(--surface-hover)' }}>
                        <div>
                          <p className="text-xs font-mono font-bold" style={{ color: 'var(--primary)' }}>{item.ticker}</p>
                          <p className="text-xs truncate max-w-[110px]" style={{ color: 'var(--text-secondary)' }}>{item.companyName}</p>
                        </div>
                        {stock && (
                          <div className="text-right">
                            <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{formatPrice(stock.price)}</p>
                            <p className={`text-xs ${isPositive(stock.change) ? 'text-green-500' : 'text-red-500'}`}>
                              {isPositive(stock.change) ? '+' : ''}{stock.changePercent.toFixed(2)}%
                            </p>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* News */}
            <div className="card">
              <h2 className="font-semibold text-sm mb-3" style={{ color: 'var(--text-primary)' }}>Financial News</h2>

              {/* City tabs */}
              <div className="flex gap-1 mb-3 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
                {CITIES.map(city => (
                  <button key={city} onClick={() => setNewsTab(city)}
                    className="px-2.5 py-1 rounded-full text-xs whitespace-nowrap transition-colors shrink-0 font-medium"
                    style={newsTab === city
                      ? { background: 'var(--primary)', color: '#fff' }
                      : { background: 'var(--surface-hover)', color: 'var(--text-secondary)' }}>
                    {city}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                {localNews.length === 0 ? (
                  <p className="text-xs text-center py-4" style={{ color: 'var(--text-secondary)' }}>No news for this city</p>
                ) : (
                  localNews.slice(0, 5).map((item: any) => (
                    <NewsCard key={item.id} {...item} onClick={() => setSelectedNews(item)} />
                  ))
                )}
              </div>
            </div>

          </div>
        </div>
      </div>

      {selectedNews && (
        <NewsModal
          news={selectedNews}
          allNews={allNews}
          onClose={() => setSelectedNews(null)}
          onSelect={setSelectedNews}
        />
      )}
    </div>
  )
}
