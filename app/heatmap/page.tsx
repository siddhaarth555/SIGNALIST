'use client'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import { cn } from '@/lib/utils'

const SECTORS = [
  {
    name: 'Information Technology',
    stocks: [
      { ticker: 'TCS', name: 'TCS', change: -0.45, size: 90 },
      { ticker: 'INFY', name: 'Infosys', change: -0.51, size: 75 },
      { ticker: 'WIPRO', name: 'Wipro', change: -0.73, size: 45 },
      { ticker: 'HCLTECH', name: 'HCL Tech', change: 1.12, size: 60 },
      { ticker: 'TECHM', name: 'Tech Mahindra', change: 0.87, size: 35 },
      { ticker: 'LTIM', name: 'LTIMindtree', change: 1.34, size: 30 },
    ],
  },
  {
    name: 'Banking & Finance',
    stocks: [
      { ticker: 'HDFCBANK', name: 'HDFC Bank', change: 1.19, size: 85 },
      { ticker: 'ICICIBANK', name: 'ICICI Bank', change: 1.20, size: 70 },
      { ticker: 'SBIN', name: 'SBI', change: 1.01, size: 65 },
      { ticker: 'KOTAKBANK', name: 'Kotak Bank', change: -0.34, size: 55 },
      { ticker: 'AXISBANK', name: 'Axis Bank', change: 0.67, size: 50 },
      { ticker: 'BAJFINANCE', name: 'Bajaj Finance', change: 1.38, size: 40 },
    ],
  },
  {
    name: 'Energy & Oil',
    stocks: [
      { ticker: 'RELIANCE', name: 'Reliance', change: 1.16, size: 100 },
      { ticker: 'ONGC', name: 'ONGC', change: 1.21, size: 45 },
      { ticker: 'NTPC', name: 'NTPC', change: -0.71, size: 40 },
      { ticker: 'POWERGRID', name: 'Power Grid', change: 0.45, size: 35 },
      { ticker: 'BPCL', name: 'BPCL', change: -1.23, size: 30 },
    ],
  },
  {
    name: 'Consumer & FMCG',
    stocks: [
      { ticker: 'HINDUNILVR', name: 'HUL', change: -0.50, size: 55 },
      { ticker: 'ITC', name: 'ITC', change: 0.89, size: 50 },
      { ticker: 'NESTLEIND', name: 'Nestle', change: -0.23, size: 30 },
      { ticker: 'BRITANNIA', name: 'Britannia', change: 0.56, size: 25 },
      { ticker: 'DABUR', name: 'Dabur', change: -0.12, size: 22 },
    ],
  },
  {
    name: 'Automobiles',
    stocks: [
      { ticker: 'MARUTI', name: 'Maruti', change: 1.05, size: 45 },
      { ticker: 'TATAMOTORS', name: 'Tata Motors', change: -1.12, size: 40 },
      { ticker: 'M&M', name: 'M&M', change: 1.67, size: 38 },
      { ticker: 'BAJAJ-AUTO', name: 'Bajaj Auto', change: 0.78, size: 35 },
      { ticker: 'HEROMOTOCO', name: 'Hero Moto', change: -0.45, size: 28 },
    ],
  },
  {
    name: 'Healthcare & Pharma',
    stocks: [
      { ticker: 'SUNPHARMA', name: 'Sun Pharma', change: 1.26, size: 42 },
      { ticker: 'DRREDDY', name: "Dr Reddy's", change: 0.89, size: 35 },
      { ticker: 'CIPLA', name: 'Cipla', change: -0.34, size: 30 },
      { ticker: 'DIVISLAB', name: "Divi's Lab", change: 1.12, size: 28 },
      { ticker: 'APOLLOHOSP', name: 'Apollo Hosp', change: 0.67, size: 25 },
    ],
  },
]

function getBg(change: number) {
  if (change >= 2)    return '#166534'
  if (change >= 1)    return '#15803d'
  if (change >= 0.3)  return '#16a34a'
  if (change >= 0)    return '#4ade80'
  if (change >= -0.3) return '#f87171'
  if (change >= -1)   return '#dc2626'
  return '#991b1b'
}

function getTextColor(change: number) {
  if (change >= 0 && change < 0.3) return '#14532d'
  if (change < 0 && change > -0.3) return '#7f1d1d'
  return '#ffffff'
}

export default function HeatmapPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Market Heatmap</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>NSE stocks grouped by sector — color shows % change today</p>
          </div>
          <div className="hidden sm:flex items-center gap-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <div className="flex items-center gap-1.5"><div className="w-4 h-4 rounded" style={{ background: '#991b1b' }} /><span>−2%+</span></div>
            <div className="flex items-center gap-1.5"><div className="w-4 h-4 rounded" style={{ background: '#dc2626' }} /><span>−1%</span></div>
            <div className="flex items-center gap-1.5"><div className="w-4 h-4 rounded" style={{ background: '#16a34a' }} /><span>+1%</span></div>
            <div className="flex items-center gap-1.5"><div className="w-4 h-4 rounded" style={{ background: '#166534' }} /><span>+2%+</span></div>
          </div>
        </div>

        <div className="space-y-4">
          {SECTORS.map(sector => (
            <div key={sector.name} className="card">
              <h2 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-secondary)' }}>
                {sector.name}
              </h2>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                {sector.stocks.map(stock => (
                  <button
                    key={stock.ticker}
                    onClick={() => router.push(`/stock/${stock.ticker}`)}
                    className="rounded-xl p-3 flex flex-col justify-between transition-transform hover:scale-105 text-left"
                    style={{
                      background: getBg(stock.change),
                      color: getTextColor(stock.change),
                      minHeight: `${Math.max(64, stock.size * 0.7)}px`,
                    }}
                  >
                    <span className="text-xs font-bold leading-tight">{stock.name}</span>
                    <span className="text-xs font-semibold mt-1">
                      {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}%
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}