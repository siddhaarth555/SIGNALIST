export interface Stock {
  ticker: string
  name: string
  price: number
  change: number
  changePercent: number
  marketCap?: number
  volume?: number
  peRatio?: number
  high?: number
  low?: number
  open?: number
  previousClose?: number
}

export interface ChartDataPoint {
  time: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface WatchlistItem {
  _id: string
  ticker: string
  companyName: string
  addedAt: string
  currentPrice?: number
  change?: number
  changePercent?: number
}

export interface Alert {
  _id: string
  ticker: string
  companyName: string
  alertType: 'price' | 'volume'
  condition: 'above' | 'below'
  targetValue: number
  frequency: 'once' | 'always'
  active: boolean
  triggered: boolean
  createdAt: string
}

export interface NewsItem {
  id: string
  headline: string
  source: string
  url: string
  publishedAt: string
  summary?: string
  tickers?: string[]
  imageUrl?: string
}

export interface MarketIndex {
  name: string
  value: number
  change: number
  changePercent: number
}

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      name?: string | null
      email?: string | null
      image?: string | null
    }
  }
}
