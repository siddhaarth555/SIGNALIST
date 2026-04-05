'use client'
import { useState, useEffect } from 'react'
import Navbar from '@/components/layout/Navbar'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { X, Plus, Search } from 'lucide-react'
import { MOCK_STOCKS } from '@/lib/polygon'
import { formatPrice, formatMarketCap, isPositive } from '@/lib/utils'

const COLORS = ['#3b82f6', '#f59e0b', '#10b981']

function generateChartData(stocks: typeof MOCK_STOCKS) {
  const data = []
  const prices: Record<string, number> = {}
  stocks.forEach(s => { prices[s.ticker] = 100 })
  for (let i = 90; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    if (d.getDay() === 0 || d.getDay() === 6) continue
    const point: any = { date: d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }) }
    stocks.forEach(s => {
      prices[s.ticker] = Math.max(50, prices[s.ticker] + (Math.random() - 0.47) * 1.5)
      point[s.ticker] = parseFloat(prices[s.ticker].toFixed(2))
    })
    data.push(point)
  }
  return data
}

const METRICS = [
  { key: 'price',         label: 'Current Price',   fmt: (v: number) => formatPrice(v) },
  { key: 'change',        label: 'Today Change',    fmt: (v: number) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}` },
  { key: 'changePercent', label: 'Today %',         fmt: (v: number) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}%` },
  { key: 'marketCap',     label: 'Market Cap',      fmt: (v: number) => formatMarketCap(v) },
  { key: 'volume',        label: 'Volume',          fmt: (v: number) => v ? (v / 100000).toFixed(2) + ' L' : '—' },
  { key: 'peRatio',       label: 'P/E Ratio',       fmt: (v: number) => v?.toFixed(1) || '—' },
]

export default function ComparePage() {
  const [selected, setSelected] = useState(MOCK_STOCKS.slice(0, 2))
  const [chartData, setChartData] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [showSearch, setShowSearch] = useState(false)

  useEffect(() => { setChartData(generateChartData(selected)) }, [selected])

  const add = (stock: typeof MOCK_STOCKS[0]) => {
    if (selected.length >= 3 || selected.find(s => s.ticker === stock.ticker)) return
    setSelected([...selected, stock])
    setShowSearch(false)
    setSearch('')
  }

  const remove = (ticker: string) => setSelected(selected.filter(s => s.ticker !== ticker))

  const results = MOCK_STOCKS.filter(s =>
    !selected.find(sel => sel.ticker === s.ticker) &&
    (s.ticker.toLowerCase().includes(search.toLowerCase()) ||
      s.name.toLowerCase().includes(search.toLowerCase()))
  )

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null
    return (
      <div className="card text-xs p-3 shadow-xl" style={{ minWidth: 140 }}>
        <p className="mb-2 font-medium" style={{ color: 'var(--text-secondary)' }}>{label}</p>
        {payload.map((p: any) => (
          <div key={p.dataKey} className="flex justify-between gap-4">
            <span style={{ color: p.color }}>{p.dataKey}</span>
            <span style={{ color: 'var(--text-primary)' }}>{p.value?.toFixed(1)}</span>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Stock Comparison</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Compare up to 3 NSE stocks side by side</p>
        </div>

        {/* Stock selector */}
        <div className="flex items-center gap-3 mb-6 flex-wrap">
          {selected.map((stock, i) => (
            <div key={stock.ticker} className="flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-medium"
              style={{ borderColor: COLORS[i], color: COLORS[i], background: COLORS[i] + '18' }}>
              <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i] }} />
              {stock.ticker}
              <button onClick={() => remove(stock.ticker)} className="ml-1 opacity-60 hover:opacity-100"><X size={13} /></button>
            </div>
          ))}

          {selected.length < 3 && (
            <div className="relative">
              <button onClick={() => setShowSearch(!showSearch)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl border text-sm transition-colors"
                style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)', background: 'var(--surface)' }}>
                <Plus size={14} />Add stock
              </button>
              {showSearch && (
                <div className="absolute top-11 left-0 z-20 w-72 card shadow-2xl animate-fade-in">
                  <div className="flex items-center gap-2 mb-3 pb-2" style={{ borderBottom: '1px solid var(--border)' }}>
                    <Search size={13} style={{ color: 'var(--text-muted)' }} />
                    <input autoFocus value={search} onChange={e => setSearch(e.target.value)}
                      placeholder="Search stocks…" className="flex-1 bg-transparent outline-none text-sm"
                      style={{ color: 'var(--text-primary)' }} />
                  </div>
                  <div className="space-y-1 max-h-52 overflow-y-auto">
                    {results.map(stock => (
                      <button key={stock.ticker} onClick={() => add(stock)}
                        className="w-full flex items-center justify-between px-2 py-2 rounded-lg text-sm text-left hover:opacity-80 transition-opacity"
                        style={{ color: 'var(--text-primary)' }}>
                        <span>
                          <span className="font-mono text-xs mr-2" style={{ color: 'var(--primary)' }}>{stock.ticker}</span>
                          {stock.name}
                        </span>
                        <Plus size={13} style={{ color: 'var(--text-muted)' }} />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Chart */}
        <div className="card mb-6">
          <h2 className="text-sm font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>Relative Performance (90 days, base = 100)</h2>
          <p className="text-xs mb-4" style={{ color: 'var(--text-secondary)' }}>Normalised so you can compare returns directly regardless of price</p>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} interval={14} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              {selected.map((stock, i) => (
                <Area key={stock.ticker} type="monotone" dataKey={stock.ticker}
                  stroke={COLORS[i]} strokeWidth={2} fill={COLORS[i] + '15'} dot={false} activeDot={{ r: 3 }} />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Metrics table */}
        <div className="card overflow-x-auto">
          <h2 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Key Metrics</h2>
          <table className="w-full text-sm min-w-[400px]">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <th className="text-left py-2.5 text-xs font-medium pr-4" style={{ color: 'var(--text-secondary)' }}>Metric</th>
                {selected.map((s, i) => (
                  <th key={s.ticker} className="text-right py-2.5 px-4 text-xs font-bold" style={{ color: COLORS[i] }}>{s.ticker}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {METRICS.map(metric => (
                <tr key={metric.key} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td className="py-3 pr-4 text-xs" style={{ color: 'var(--text-secondary)' }}>{metric.label}</td>
                  {selected.map((s, i) => {
                    const val = (s as any)[metric.key] as number
                    const isChange = metric.key === 'change' || metric.key === 'changePercent'
                    return (
                      <td key={s.ticker} className="py-3 px-4 text-right text-sm font-semibold"
                        style={{ color: isChange ? (isPositive(val) ? '#00c076' : '#ff4757') : 'var(--text-primary)' }}>
                        {metric.fmt(val)}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}