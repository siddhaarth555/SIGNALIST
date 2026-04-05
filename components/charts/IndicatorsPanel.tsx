'use client'
import { useMemo, useState } from 'react'
import {
  ComposedChart, Line, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, ReferenceLine, Area,
} from 'recharts'
import {
  calcRSI, calcMACD, calcBollingerBands,
  calcSMA, calcEMA, calcOBV, calcVWAP, getSignals,
} from '@/lib/indicators'
import type { OHLCV } from '@/lib/indicators'
import { TrendingUp, TrendingDown, Minus, Info } from 'lucide-react'

interface Props {
  data: OHLCV[]
  ticker: string
}

const SIG_COLOR: Record<string, string> = {
  'Strong Buy': '#00c076', 'Buy': '#4ade80',
  'Neutral': '#94a3b8', 'Sell': '#f87171', 'Strong Sell': '#ff4757',
}
const SIG_BG: Record<string, string> = {
  'Strong Buy': 'rgba(0,192,118,0.12)', 'Buy': 'rgba(74,222,128,0.12)',
  'Neutral': 'rgba(148,163,184,0.1)', 'Sell': 'rgba(248,113,113,0.12)', 'Strong Sell': 'rgba(255,71,87,0.12)',
}

function Badge({ signal }: { signal: string }) {
  const color = SIG_COLOR[signal] || SIG_COLOR['Neutral']
  const bg = SIG_BG[signal] || SIG_BG['Neutral']
  const Icon = signal.includes('Buy') ? TrendingUp : signal.includes('Sell') ? TrendingDown : Minus
  return (
    <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full"
      style={{ color, background: bg }}>
      <Icon size={11} />{signal}
    </span>
  )
}

function Tip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="card text-xs p-2.5 shadow-xl" style={{ minWidth: 130 }}>
      <p className="mb-1 font-medium" style={{ color: 'var(--text-muted)' }}>{label}</p>
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex justify-between gap-4">
          <span style={{ color: p.color || p.stroke }}>{p.name}</span>
          <span className="font-bold" style={{ color: 'var(--text-primary)' }}>
            {typeof p.value === 'number' ? p.value.toFixed(2) : '—'}
          </span>
        </div>
      ))}
    </div>
  )
}

const INDS = [
  {
    key: 'rsi', label: 'RSI',
    fullName: 'Relative Strength Index (14)',
    what: 'Measures how fast prices are moving, on a scale of 0 to 100.',
    how: 'Below 30 = oversold, stock may bounce up (Buy signal). Above 70 = overbought, stock may fall (Sell signal). 50 is neutral.',
  },
  {
    key: 'macd', label: 'MACD',
    fullName: 'MACD (12, 26, 9)',
    what: 'Compares two moving averages to show momentum and direction.',
    how: 'Blue line crossing above yellow line = Buy. Crossing below = Sell. Green bars = rising momentum. Red bars = falling momentum.',
  },
  {
    key: 'bb', label: 'Bollinger Bands',
    fullName: 'Bollinger Bands (20, 2)',
    what: 'Three bands around price — middle average, upper and lower limits.',
    how: 'Price touching lower band = oversold, Buy. Touching upper band = overbought, Sell. Bands squeezing = big move coming.',
  },
  {
    key: 'sma', label: 'SMA',
    fullName: 'Simple Moving Average (20 & 50 days)',
    what: 'Average price over 20 or 50 days, drawn as a smooth line.',
    how: 'Price above SMA = uptrend. SMA 20 crossing above SMA 50 = Golden Cross = strong Buy. Crossing below = Death Cross = Sell.',
  },
  {
    key: 'ema', label: 'EMA',
    fullName: 'Exponential Moving Average (9 & 21 days)',
    what: 'Like SMA but reacts faster to recent prices.',
    how: 'EMA 9 crossing above EMA 21 = Buy. Crossing below = Sell. Price above both = strong uptrend.',
  },
  {
    key: 'obv', label: 'OBV',
    fullName: 'On-Balance Volume',
    what: 'Tracks whether money is flowing into or out of a stock using volume.',
    how: 'Rising OBV = buyers in control = bullish. Falling OBV = sellers in control = bearish. OBV rising while price falls = upcoming reversal.',
  },
  {
    key: 'vwap', label: 'VWAP',
    fullName: 'Volume Weighted Average Price',
    what: 'The average price paid by all traders today, weighted by volume.',
    how: 'Price above VWAP = bullish, institutions are buying. Price below VWAP = bearish. Used as a buy/sell reference by big traders.',
  },
]

export default function IndicatorsPanel({ data, ticker }: Props) {
  const [active, setActive] = useState('rsi')
  const [showInfo, setShowInfo] = useState(false)

  const closes  = useMemo(() => data.map(d => d.close), [data])
  const volumes = useMemo(() => data.map(d => d.volume), [data])
  const dates   = useMemo(() => data.map(d => {
    const dt = new Date(d.time)
    return `${dt.getDate()}/${dt.getMonth() + 1}`
  }), [data])

  const rsiArr  = useMemo(() => calcRSI(closes), [closes])
  const macd    = useMemo(() => calcMACD(closes), [closes])
  const bb      = useMemo(() => calcBollingerBands(closes), [closes])
  const sma20   = useMemo(() => calcSMA(closes, 20), [closes])
  const sma50   = useMemo(() => calcSMA(closes, 50), [closes])
  const ema9    = useMemo(() => calcEMA(closes, 9), [closes])
  const ema21   = useMemo(() => calcEMA(closes, 21), [closes])
  const obv     = useMemo(() => calcOBV(closes, volumes), [closes, volumes])
  const vwap    = useMemo(() => calcVWAP(data), [data])
  const signals = useMemo(() => getSignals(closes, volumes), [closes, volumes])

  const n   = data.length
  const idx = Math.max(0, n - 90)

  const chartData = useMemo(() => {
    return dates.slice(idx).map((d, i) => {
      const j = idx + i
      const pt: any = { date: d }
      switch (active) {
        case 'rsi':
          pt['RSI'] = rsiArr[j] != null ? +((rsiArr[j] as number).toFixed(2)) : null
          break
        case 'macd':
          pt['MACD']      = macd.macdLine[j] != null ? +((macd.macdLine[j] as number).toFixed(4)) : null
          pt['Signal']    = macd.signalLine[j] != null ? +((macd.signalLine[j] as number).toFixed(4)) : null
          pt['Histogram'] = macd.histogram[j] != null ? +((macd.histogram[j] as number).toFixed(4)) : null
          break
        case 'bb':
          pt['Upper']  = bb[j]?.upper  != null ? +((bb[j].upper  as number).toFixed(2)) : null
          pt['Middle'] = bb[j]?.middle != null ? +((bb[j].middle as number).toFixed(2)) : null
          pt['Lower']  = bb[j]?.lower  != null ? +((bb[j].lower  as number).toFixed(2)) : null
          pt['Price']  = +(closes[j].toFixed(2))
          break
        case 'sma':
          pt['Price']  = +(closes[j].toFixed(2))
          pt['SMA 20'] = sma20[j] != null ? +((sma20[j] as number).toFixed(2)) : null
          pt['SMA 50'] = sma50[j] != null ? +((sma50[j] as number).toFixed(2)) : null
          break
        case 'ema':
          pt['Price']  = +(closes[j].toFixed(2))
          pt['EMA 9']  = ema9[j]  != null ? +((ema9[j]  as number).toFixed(2)) : null
          pt['EMA 21'] = ema21[j] != null ? +((ema21[j] as number).toFixed(2)) : null
          break
        case 'obv':
          pt['OBV (thousands)'] = Math.round(obv[j] / 1000)
          break
        case 'vwap':
          pt['Price'] = +(closes[j].toFixed(2))
          pt['VWAP']  = +(vwap[j].toFixed(2))
          break
      }
      return pt
    })
  }, [active, idx, dates, closes, rsiArr, macd, bb, sma20, sma50, ema9, ema21, obv, vwap])

  const currentSignal = (() => {
    if (active === 'rsi')  return signals.rsi?.signal  || 'Neutral'
    if (active === 'macd') return signals.macd?.signal || 'Neutral'
    if (active === 'bb')   return signals.bb?.signal   || 'Neutral'
    if (active === 'sma')  return closes[n-1] > (sma20[n-1] as number || 0) ? 'Buy' : 'Sell'
    if (active === 'ema')  return closes[n-1] > (ema9[n-1]  as number || 0) ? 'Buy' : 'Sell'
    if (active === 'obv')  return obv[n-1] > obv[Math.max(0, n-10)] ? 'Buy' : 'Sell'
    if (active === 'vwap') return closes[n-1] > vwap[n-1] ? 'Buy' : 'Sell'
    return 'Neutral'
  })()

  const ind = INDS.find(i => i.key === active)!

  const xAxis = <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} interval={11} />
  const yAxis = <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} domain={['auto','auto']} width={50} />

  function renderChart() {
    switch (active) {
      case 'rsi':
        return (
          <ResponsiveContainer width="100%" height={200}>
            <ComposedChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              {xAxis}
              <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} domain={[0, 100]} width={35} />
              <Tooltip content={<Tip />} />
              <ReferenceLine y={70} stroke="#ff4757" strokeDasharray="4 2" strokeWidth={1} label={{ value: '70', position: 'right', fill: '#ff4757', fontSize: 9 }} />
              <ReferenceLine y={50} stroke="#94a3b8" strokeDasharray="3 3" strokeWidth={0.6} />
              <ReferenceLine y={30} stroke="#00c076" strokeDasharray="4 2" strokeWidth={1} label={{ value: '30', position: 'right', fill: '#00c076', fontSize: 9 }} />
              <Area type="monotone" dataKey="RSI" stroke="#F5C518" strokeWidth={2} fill="rgba(245,197,24,0.08)" dot={false} connectNulls name="RSI" />
            </ComposedChart>
          </ResponsiveContainer>
        )
      case 'macd':
        return (
          <ResponsiveContainer width="100%" height={200}>
            <ComposedChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              {xAxis}{yAxis}
              <Tooltip content={<Tip />} />
              <ReferenceLine y={0} stroke="#94a3b8" strokeWidth={0.8} />
              <Bar dataKey="Histogram" fill="#3b82f6" opacity={0.45} radius={[2,2,0,0]} name="Histogram" />
              <Line type="monotone" dataKey="MACD"   stroke="#3b82f6" strokeWidth={2}   dot={false} connectNulls name="MACD" />
              <Line type="monotone" dataKey="Signal" stroke="#F5C518" strokeWidth={1.5} dot={false} connectNulls name="Signal" strokeDasharray="5 3" />
            </ComposedChart>
          </ResponsiveContainer>
        )
      case 'bb':
        return (
          <ResponsiveContainer width="100%" height={200}>
            <ComposedChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              {xAxis}{yAxis}
              <Tooltip content={<Tip />} />
              <Line type="monotone" dataKey="Upper"  stroke="#ff4757" strokeWidth={1}   dot={false} connectNulls strokeDasharray="5 3" name="Upper band" />
              <Line type="monotone" dataKey="Middle" stroke="#94a3b8" strokeWidth={1}   dot={false} connectNulls strokeDasharray="3 3" name="SMA 20" />
              <Line type="monotone" dataKey="Lower"  stroke="#00c076" strokeWidth={1}   dot={false} connectNulls strokeDasharray="5 3" name="Lower band" />
              <Line type="monotone" dataKey="Price"  stroke="#F5C518" strokeWidth={2}   dot={false} connectNulls name="Price" />
            </ComposedChart>
          </ResponsiveContainer>
        )
      case 'sma':
        return (
          <ResponsiveContainer width="100%" height={200}>
            <ComposedChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              {xAxis}{yAxis}
              <Tooltip content={<Tip />} />
              <Line type="monotone" dataKey="Price"  stroke="#94a3b8" strokeWidth={1.5} dot={false} connectNulls name="Price" />
              <Line type="monotone" dataKey="SMA 20" stroke="#F5C518" strokeWidth={2}   dot={false} connectNulls name="SMA 20" />
              <Line type="monotone" dataKey="SMA 50" stroke="#8b5cf6" strokeWidth={2}   dot={false} connectNulls name="SMA 50" />
            </ComposedChart>
          </ResponsiveContainer>
        )
      case 'ema':
        return (
          <ResponsiveContainer width="100%" height={200}>
            <ComposedChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              {xAxis}{yAxis}
              <Tooltip content={<Tip />} />
              <Line type="monotone" dataKey="Price"  stroke="#94a3b8" strokeWidth={1.5} dot={false} connectNulls name="Price" />
              <Line type="monotone" dataKey="EMA 9"  stroke="#10b981" strokeWidth={2}   dot={false} connectNulls name="EMA 9" />
              <Line type="monotone" dataKey="EMA 21" stroke="#f43f5e" strokeWidth={2}   dot={false} connectNulls name="EMA 21" />
            </ComposedChart>
          </ResponsiveContainer>
        )
      case 'obv':
        return (
          <ResponsiveContainer width="100%" height={200}>
            <ComposedChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              {xAxis}{yAxis}
              <Tooltip content={<Tip />} />
              <Area type="monotone" dataKey="OBV (thousands)" stroke="#8b5cf6" strokeWidth={2} fill="rgba(139,92,246,0.1)" dot={false} connectNulls name="OBV (K)" />
            </ComposedChart>
          </ResponsiveContainer>
        )
      case 'vwap':
        return (
          <ResponsiveContainer width="100%" height={200}>
            <ComposedChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              {xAxis}{yAxis}
              <Tooltip content={<Tip />} />
              <Line type="monotone" dataKey="Price" stroke="#94a3b8" strokeWidth={1.5} dot={false} connectNulls name="Price" />
              <Line type="monotone" dataKey="VWAP"  stroke="#f43f5e" strokeWidth={2}   dot={false} connectNulls name="VWAP" strokeDasharray="6 3" />
            </ComposedChart>
          </ResponsiveContainer>
        )
    }
  }

  const summaryRows = [
    { name: 'RSI (14)',   val: rsiArr[n-1]?.toFixed(1) || '—',       sig: signals.rsi?.signal  || 'Neutral', key: 'rsi' },
    { name: 'MACD',      val: macd.macdLine[n-1]?.toFixed(3) || '—', sig: signals.macd?.signal || 'Neutral', key: 'macd' },
    { name: 'Bollinger', val: signals.bb?.signal || '—',              sig: signals.bb?.signal   || 'Neutral', key: 'bb' },
    { name: 'SMA 20',    val: sma20[n-1]?.toFixed(2) || '—',         sig: closes[n-1] > (sma20[n-1] as number || 0) ? 'Buy' : 'Sell', key: 'sma' },
    { name: 'SMA 50',    val: sma50[n-1]?.toFixed(2) || '—',         sig: closes[n-1] > (sma50[n-1] as number || 0) ? 'Buy' : 'Sell', key: 'sma' },
    { name: 'EMA 9',     val: ema9[n-1]?.toFixed(2)  || '—',         sig: closes[n-1] > (ema9[n-1]  as number || 0) ? 'Buy' : 'Sell', key: 'ema' },
    { name: 'EMA 21',    val: ema21[n-1]?.toFixed(2) || '—',         sig: closes[n-1] > (ema21[n-1] as number || 0) ? 'Buy' : 'Sell', key: 'ema' },
    { name: 'VWAP',      val: vwap[n-1]?.toFixed(2)  || '—',         sig: closes[n-1] > vwap[n-1] ? 'Buy' : 'Sell', key: 'vwap' },
  ]

  return (
    <div className="card">
      {/* Panel header */}
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div>
          <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Technical Indicators</h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Pick an indicator — its chart appears below
          </p>
        </div>
        <Badge signal={signals.overall || 'Neutral'} />
      </div>

      {/* Selector pills */}
      <div className="flex gap-2 flex-wrap mb-5">
        {INDS.map(ind => (
          <button key={ind.key}
            onClick={() => { setActive(ind.key); setShowInfo(false) }}
            className="px-3 py-1.5 rounded-full text-xs font-semibold border transition-all"
            style={active === ind.key
              ? { background: 'var(--primary)', color: '#000', borderColor: 'var(--primary)' }
              : { background: 'var(--surface-hover)', color: 'var(--text-secondary)', borderColor: 'var(--border)' }
            }>
            {ind.label}
          </button>
        ))}
      </div>

      {/* Active indicator info box */}
      <div className="rounded-xl p-4 mb-4" style={{ background: 'var(--surface-hover)', border: '1px solid var(--border)' }}>
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{ind.fullName}</span>
              <Badge signal={currentSignal} />
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>What it is: </strong>{ind.what}
            </p>
          </div>
          <button onClick={() => setShowInfo(v => !v)}
            className="p-1.5 rounded-lg transition-colors shrink-0"
            style={{
              color: showInfo ? 'var(--primary)' : 'var(--text-muted)',
              background: showInfo ? 'rgba(245,197,24,0.12)' : 'transparent',
            }}
            title="How to read this indicator">
            <Info size={15} />
          </button>
        </div>

        {showInfo && (
          <div className="mt-3 pt-3 animate-fade-in" style={{ borderTop: '1px solid var(--border)' }}>
            <p className="text-xs font-semibold mb-1.5" style={{ color: 'var(--primary)' }}>
              How to read it:
            </p>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {ind.how}
            </p>

            {active === 'rsi' && (
              <div className="flex gap-2 mt-3 flex-wrap">
                {[
                  { range: '0–30',   label: 'Oversold → Buy',   color: '#00c076', bg: 'rgba(0,192,118,0.1)' },
                  { range: '30–50',  label: 'Slightly bearish', color: '#94a3b8', bg: 'rgba(148,163,184,0.1)' },
                  { range: '50–70',  label: 'Slightly bullish', color: '#F5C518', bg: 'rgba(245,197,24,0.1)' },
                  { range: '70–100', label: 'Overbought → Sell',color: '#ff4757', bg: 'rgba(255,71,87,0.1)' },
                ].map(z => (
                  <span key={z.range} className="text-xs px-2.5 py-1 rounded-lg font-medium"
                    style={{ color: z.color, background: z.bg }}>
                    {z.range}: {z.label}
                  </span>
                ))}
              </div>
            )}

            {active === 'macd' && (
              <div className="flex gap-3 mt-3 flex-wrap text-xs">
                {[
                  { dot: '#3b82f6', label: 'Blue line = MACD' },
                  { dot: '#F5C518', label: 'Yellow line = Signal' },
                  { dot: '#3b82f6', label: 'Bars = Histogram (gap between lines)' },
                ].map(z => (
                  <span key={z.label} className="flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: z.dot }} />
                    {z.label}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Chart area */}
      <div className="rounded-xl overflow-hidden pt-3 px-1" style={{ border: '1px solid var(--border)', background: 'var(--surface-hover)' }}>

        {/* Legend */}
        <div className="flex gap-3 px-3 mb-2 flex-wrap text-xs" style={{ color: 'var(--text-muted)' }}>
          {active === 'rsi' && (
            <>
              <span className="flex items-center gap-1"><span className="w-5 h-px inline-block" style={{ background: '#ff4757' }} />70 Overbought</span>
              <span className="flex items-center gap-1"><span className="w-5 h-px inline-block" style={{ background: '#00c076' }} />30 Oversold</span>
              <span className="flex items-center gap-1"><span className="w-5 h-0.5 inline-block rounded" style={{ background: '#F5C518' }} />RSI line</span>
            </>
          )}
          {active === 'macd' && (
            <>
              <span className="flex items-center gap-1"><span className="w-5 h-0.5 inline-block rounded" style={{ background: '#3b82f6' }} />MACD</span>
              <span className="flex items-center gap-1"><span className="w-5 h-0.5 inline-block rounded" style={{ background: '#F5C518' }} />Signal</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 inline-block rounded opacity-50" style={{ background: '#3b82f6' }} />Histogram</span>
            </>
          )}
          {active === 'bb' && (
            <>
              <span className="flex items-center gap-1"><span className="w-5 h-px inline-block" style={{ background: '#ff4757' }} />Upper (Sell zone)</span>
              <span className="flex items-center gap-1"><span className="w-5 h-px inline-block" style={{ background: '#00c076' }} />Lower (Buy zone)</span>
              <span className="flex items-center gap-1"><span className="w-5 h-0.5 inline-block rounded" style={{ background: '#F5C518' }} />Price</span>
            </>
          )}
          {active === 'sma' && (
            <>
              <span className="flex items-center gap-1"><span className="w-5 h-0.5 inline-block rounded" style={{ background: '#F5C518' }} />SMA 20</span>
              <span className="flex items-center gap-1"><span className="w-5 h-0.5 inline-block rounded" style={{ background: '#8b5cf6' }} />SMA 50</span>
              <span className="flex items-center gap-1"><span className="w-5 h-0.5 inline-block rounded" style={{ background: '#94a3b8' }} />Price</span>
            </>
          )}
          {active === 'ema' && (
            <>
              <span className="flex items-center gap-1"><span className="w-5 h-0.5 inline-block rounded" style={{ background: '#10b981' }} />EMA 9</span>
              <span className="flex items-center gap-1"><span className="w-5 h-0.5 inline-block rounded" style={{ background: '#f43f5e' }} />EMA 21</span>
              <span className="flex items-center gap-1"><span className="w-5 h-0.5 inline-block rounded" style={{ background: '#94a3b8' }} />Price</span>
            </>
          )}
          {active === 'obv' && (
            <span className="flex items-center gap-1"><span className="w-5 h-0.5 inline-block rounded" style={{ background: '#8b5cf6' }} />OBV (in thousands)</span>
          )}
          {active === 'vwap' && (
            <>
              <span className="flex items-center gap-1"><span className="w-5 h-0.5 inline-block rounded" style={{ background: '#f43f5e' }} />VWAP</span>
              <span className="flex items-center gap-1"><span className="w-5 h-0.5 inline-block rounded" style={{ background: '#94a3b8' }} />Price</span>
            </>
          )}
        </div>

        {renderChart()}
      </div>

      {/* Summary table */}
      <div className="mt-5">
        <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>
          All indicators summary — click any row to see its chart
        </p>
        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
          {summaryRows.map((row, i) => {
            const color = SIG_COLOR[row.sig] || SIG_COLOR['Neutral']
            const bg    = SIG_BG[row.sig]    || SIG_BG['Neutral']
            return (
              <div key={row.name}
                onClick={() => setActive(row.key)}
                className="flex items-center justify-between px-4 py-2.5 cursor-pointer transition-opacity hover:opacity-70 text-xs"
                style={{ borderBottom: i < summaryRows.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{row.name}</span>
                <div className="flex items-center gap-3">
                  <span className="font-mono" style={{ color: 'var(--text-secondary)' }}>{row.val}</span>
                  <span className="px-2 py-0.5 rounded-full font-bold" style={{ color, background: bg }}>{row.sig}</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}