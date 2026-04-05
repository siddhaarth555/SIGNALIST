import { NextRequest, NextResponse } from 'next/server'
import { MOCK_STOCKS } from '@/lib/polygon'

const NSE_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
  'Accept': '*/*',
  'Accept-Language': 'en-US,en;q=0.9',
  'Referer': 'https://www.nseindia.com/',
}

async function getCookies() {
  const res = await fetch('https://www.nseindia.com', {
    headers: NSE_HEADERS,
    signal: AbortSignal.timeout(8000),
  })
  return (res.headers.get('set-cookie') || '')
    .split(',').map(c => c.split(';')[0].trim()).join('; ')
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const ticker = searchParams.get('ticker')
  const type = searchParams.get('type') || 'snapshot'

  if (!ticker) {
    return NextResponse.json({ stocks: MOCK_STOCKS })
  }

  const mock = MOCK_STOCKS.find(s => s.ticker === ticker.toUpperCase())

  try {
    const cookies = await getCookies()

    if (type === 'snapshot' || type === 'details') {
      const res = await fetch(
        `https://www.nseindia.com/api/quote-equity?symbol=${encodeURIComponent(ticker.toUpperCase())}`,
        { headers: { ...NSE_HEADERS, Cookie: cookies }, signal: AbortSignal.timeout(8000) }
      )

      if (!res.ok) throw new Error('NSE quote failed')
      const data = await res.json()
      const info = data?.priceInfo
      const meta = data?.info
      const secInfo = data?.securityInfo

      if (info) {
        const price = info.lastPrice ?? mock?.price ?? 0
        const prevClose = info.previousClose ?? (mock ? mock.price - mock.change : 0)
        const change = parseFloat((price - prevClose).toFixed(2))
        const changePercent = parseFloat(((change / prevClose) * 100).toFixed(2))

        return NextResponse.json({
          ticker: ticker.toUpperCase(),
          name: meta?.companyName || mock?.name,
          price: parseFloat(price.toFixed(2)),
          change,
          changePercent,
          open: info.open,
          prevClose: parseFloat(prevClose.toFixed(2)),
          high: info.intraDayHighLow?.max,
          low: info.intraDayHighLow?.min,
          weekHigh52: info.weekHighLow?.max,
          weekLow52: info.weekHighLow?.min,
          volume: info.totalTradedVolume,
          marketCap: mock?.marketCap,
          peRatio: info.pe ?? mock?.peRatio,
          faceValue: secInfo?.faceVal ?? 10,
          industry: meta?.industry,
          source: 'nse',
        })
      }
    }

    if (type === 'chart') {
      // NSE historical data
      const to = new Date().toISOString().split('T')[0].split('-').reverse().join('-')
      const fromDate = new Date(Date.now() - 180 * 24 * 60 * 60 * 1000)
      const from = fromDate.toISOString().split('T')[0].split('-').reverse().join('-')

      const res = await fetch(
        `https://www.nseindia.com/api/historical/cm/equity?symbol=${encodeURIComponent(ticker.toUpperCase())}&series=[%22EQ%22]&from=${from}&to=${to}`,
        { headers: { ...NSE_HEADERS, Cookie: cookies }, signal: AbortSignal.timeout(10000) }
      )

      if (!res.ok) throw new Error('NSE chart failed')
      const data = await res.json()

      // Convert NSE format to candlestick format
      const candles = (data?.data || []).map((d: any) => ({
        time: d.CH_TIMESTAMP?.split('T')[0] || d.mTIMESTAMP,
        open: d.CH_OPENING_PRICE,
        high: d.CH_TRADE_HIGH_PRICE,
        low: d.CH_TRADE_LOW_PRICE,
        close: d.CH_CLOSING_PRICE,
        volume: d.CH_TOT_TRADED_QTY,
      })).filter((c: any) => c.time && c.close).reverse()

      return NextResponse.json({ candles, source: 'nse' })
    }
  } catch (err) {
    console.error('NSE market error:', err)
  }

  // Fallback
  return NextResponse.json({
    ticker: ticker?.toUpperCase(),
    name: mock?.name,
    price: mock?.price ?? 0,
    change: mock?.change ?? 0,
    changePercent: mock?.changePercent ?? 0,
    marketCap: mock?.marketCap,
    peRatio: mock?.peRatio,
    source: 'mock',
  })
}