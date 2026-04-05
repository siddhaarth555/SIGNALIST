'use client'
import { useRouter } from 'next/navigation'
import { formatPrice, formatMarketCap, isPositive } from '@/lib/utils'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface Stock {
  ticker: string
  name: string
  price: number
  change: number
  changePercent: number
  marketCap?: number
  volume?: number
  peRatio?: number
}

export default function StockTable({ stocks }: { stocks: Stock[] }) {
  const router = useRouter()
  return (
    <div className="overflow-x-auto -mx-1">
      <table className="w-full text-sm min-w-[500px]">
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border)' }}>
            {['Company','Symbol','Price','Change','Mkt Cap','P/E'].map((h, i) => (
              <th key={h} className={`py-2.5 text-xs font-medium ${i === 0 ? 'text-left pl-2' : 'text-right pr-2'} ${i >= 4 ? 'hidden md:table-cell' : ''}`}
                style={{ color: 'var(--text-secondary)' }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {stocks.map(stock => {
            const pos = isPositive(stock.change)
            return (
              <tr key={stock.ticker} onClick={() => router.push(`/stock/${stock.ticker}`)}
                className="cursor-pointer transition-colors hover:opacity-80"
                style={{ borderBottom: '1px solid var(--border)' }}>
                <td className="py-3 pl-2">
                  <span className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>{stock.name}</span>
                </td>
                <td className="py-3 pr-2 text-right">
                  <span className="font-mono text-xs font-bold" style={{ color: 'var(--primary)' }}>{stock.ticker}</span>
                </td>
                <td className="py-3 pr-2 text-right font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                  {formatPrice(stock.price)}
                </td>
                <td className="py-3 pr-2 text-right">
                  <span className={`flex items-center justify-end gap-1 text-xs font-semibold ${pos ? 'text-green-500' : 'text-red-500'}`}>
                    {pos ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                    {pos ? '+' : ''}{stock.changePercent.toFixed(2)}%
                  </span>
                </td>
                <td className="py-3 pr-2 text-right text-xs hidden md:table-cell" style={{ color: 'var(--text-secondary)' }}>
                  {stock.marketCap ? formatMarketCap(stock.marketCap) : '—'}
                </td>
                <td className="py-3 pr-2 text-right text-xs hidden md:table-cell" style={{ color: 'var(--text-secondary)' }}>
                  {stock.peRatio?.toFixed(1) || '—'}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
