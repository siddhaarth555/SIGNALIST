'use client'
import Link from 'next/link'
import { cn, formatPrice, isPositive } from '@/lib/utils'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface Props {
  ticker: string
  name: string
  price: number
  change: number
  changePercent: number
  volume?: number
  marketCap?: number
}

export default function StockCard({ ticker, name, price, change, changePercent, volume, marketCap }: Props) {
  const positive = isPositive(change)

  return (
    <Link href={`/stock/${ticker}`} className="block">
      <div className="bg-surface border border-border rounded-xl p-4 hover:border-borderHover transition-all hover:bg-surfaceHover group">
        <div className="flex items-start justify-between mb-3">
          <div>
            <span className="text-xs font-mono font-semibold text-primary">{ticker}</span>
            <p className="text-xs text-textSecondary mt-0.5 truncate max-w-[120px]">{name}</p>
          </div>
          <div className={cn('flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-md', positive ? 'bg-green/10 text-green' : 'bg-red/10 text-red')}>
            {positive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
            {positive ? '+' : ''}{changePercent.toFixed(2)}%
          </div>
        </div>
        <p className="text-lg font-semibold">{formatPrice(price)}</p>
        <p className={cn('text-xs mt-0.5', positive ? 'text-green' : 'text-red')}>
          {positive ? '+' : ''}{change.toFixed(2)} today
        </p>
      </div>
    </Link>
  )
}
