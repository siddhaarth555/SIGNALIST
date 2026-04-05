'use client'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useMemo } from 'react'

const TAB_CONFIG: Record<string, { start: number; volatility: number; trend: number; color: string }> = {
  Indices: { start: 24000, volatility: 200,  trend:  0.3,  color: '#3b82f6' },
  Stocks:  { start: 5800,  volatility: 120,  trend:  0.5,  color: '#3b82f6' },
  ETFs:    { start: 180,   volatility: 4,    trend:  0.2,  color: '#10b981' },
  'F&O':   { start: 24200, volatility: 350,  trend: -0.1,  color: '#f59e0b' },
  Bonds:   { start: 7.2,   volatility: 0.08, trend: -0.05, color: '#8b5cf6' },
  MF:      { start: 95,    volatility: 1.5,  trend:  0.4,  color: '#06b6d4' },
}

function generateData(tab: string) {
  const cfg = TAB_CONFIG[tab] || TAB_CONFIG.Stocks
  const now = new Date()
  const data = []
  let val = cfg.start

  for (let i = 89; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    if (d.getDay() === 0 || d.getDay() === 6) continue
    // deterministic seed so chart doesn't jump on re-render
    const seed = d.getDate() + d.getMonth() * 31 + tab.length
    val = val + (Math.sin(seed * 0.37) * cfg.volatility * 0.4) + cfg.trend
    val = Math.max(val, cfg.start * 0.75)
    data.push({
      date: d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
      value: parseFloat(val.toFixed(cfg.volatility < 1 ? 3 : 2)),
    })
  }
  return data
}

interface Props {
  data?: { date: string; value: number }[]
  height?: number
  tab?: string
}

export default function MarketChart({ data, height = 200, tab = 'Stocks' }: Props) {
  const cfg = TAB_CONFIG[tab] || TAB_CONFIG.Stocks
  const chartData = useMemo(() => data || generateData(tab), [data, tab])
  const first = chartData[0]?.value || 0
  const last = chartData[chartData.length - 1]?.value || 0
  const isUp = last >= first
  const color = isUp ? '#10b981' : '#ef4444'

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null
    return (
      <div className="card text-xs px-3 py-2 shadow-xl" style={{ minWidth: 120 }}>
        <p className="mb-1" style={{ color: 'var(--text-secondary)' }}>{label}</p>
        <p className="font-bold" style={{ color: 'var(--text-primary)' }}>{payload[0].value?.toLocaleString('en-IN')}</p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-3">
        <span className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
          {last.toLocaleString('en-IN')}
        </span>
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${isUp ? 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/30' : 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/30'}`}>
          {isUp ? '+' : ''}{((last - first) / first * 100).toFixed(2)}% (90d)
        </span>
      </div>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
          <defs>
            <linearGradient id={`grad-${tab}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor={color} stopOpacity={0.25} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} interval={14} />
          <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} domain={['auto', 'auto']} tickFormatter={v => v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v} />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="value" stroke={color} strokeWidth={1.5}
            fill={`url(#grad-${tab})`} dot={false} activeDot={{ r: 3, fill: color }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
