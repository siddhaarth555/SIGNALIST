import { NextRequest, NextResponse } from 'next/server'
import { MOCK_STOCKS } from '@/lib/polygon'

const NSE_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': '*/*',
  'Accept-Language': 'en-US,en;q=0.9',
  'Accept-Encoding': 'gzip, deflate, br',
  'Referer': 'https://www.nseindia.com/',
  'Connection': 'keep-alive',
}

// Step 1: get cookies from NSE homepage (required for their API)
async function getNSECookies(): Promise<string> {
  const res = await fetch('https://www.nseindia.com', {
    headers: NSE_HEADERS,
    signal: AbortSignal.timeout(8000),
  })
  const cookies = res.headers.get('set-cookie') || ''
  // Extract just the cookie values
  return cookies
    .split(',')
    .map(c => c.split(';')[0].trim())
    .join('; ')
}

// Step 2: fetch quote for a single ticker
async function fetchNSEQuote(ticker: string, cookies: string) {
  const url = `https://www.nseindia.com/api/quote-equity?symbol=${encodeURIComponent(ticker)}`
  const res = await fetch(url, {
    headers: { ...NSE_HEADERS, 'Cookie': cookies },
    signal: AbortSignal.timeout(8000),
  })
  if (!res.ok) throw new Error(`NSE ${ticker} ${res.status}`)
  return res.json()
}

// Step 3: fetch all tickers at once from market status endpoint
async function fetchNSEMarketData(tickers: string[], cookies: string) {
  const symbolList = tickers.join('%2C')
  const url = `https://www.nseindia.com/api/market-data-pre-open?key=ALL`
  const res = await fetch(url, {
    headers: { ...NSE_HEADERS, 'Cookie': cookies },
    signal: AbortSignal.timeout(10000),
  })
  if (!res.ok) throw new Error(`NSE market data ${res.status}`)
  return res.json()
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const tickerParam = searchParams.get('tickers')
  const tickers = tickerParam
    ? tickerParam.split(',')
    : MOCK_STOCKS.map(s => s.ticker)

  try {
    // Get NSE session cookies first
    const cookies = await getNSECookies()

    // Fetch each ticker in parallel
    const results = await Promise.allSettled(
      tickers.map(ticker => fetchNSEQuote(ticker, cookies))
    )

    const prices = results.map((result, i) => {
      const ticker = tickers[i]
      const mock = MOCK_STOCKS.find(s => s.ticker === ticker)!

      if (result.status === 'fulfilled') {
        const data = result.value
        // NSE quote-equity response structure
        const info = data?.priceInfo
        const meta = data?.info

        if (info && meta) {
          const price = info.lastPrice ?? info.close ?? mock.price
          const prevClose = info.previousClose ?? info.close ?? (mock.price - mock.change)
          const change = parseFloat((price - prevClose).toFixed(2))
          const changePercent = parseFloat(((change / prevClose) * 100).toFixed(2))

          return {
            ticker,
            name: meta.companyName || mock.name,
            price: parseFloat(price.toFixed(2)),
            change,
            changePercent,
            marketCap: mock.marketCap,
            volume: info.totalTradedVolume ?? mock.volume,
            peRatio: mock.peRatio,
            high: info.intraDayHighLow?.max ?? info.weekHighLow?.max,
            low: info.intraDayHighLow?.min ?? info.weekHighLow?.min,
            open: info.open,
            prevClose: parseFloat(prevClose.toFixed(2)),
            source: 'nse',
          }
        }
      }

      // Fallback to mock if NSE fails for this ticker
      return {
        ticker,
        name: mock.name,
        price: mock.price,
        change: mock.change,
        changePercent: mock.changePercent,
        marketCap: mock.marketCap,
        volume: mock.volume,
        peRatio: mock.peRatio,
        source: 'mock',
      }
    })

    return NextResponse.json(
      { prices, updatedAt: new Date().toISOString() },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (err) {
    // Full fallback — NSE blocked or down
    console.error('NSE API error:', err)
    const prices = MOCK_STOCKS
      .filter(s => tickers.includes(s.ticker))
      .map(s => ({ ...s, source: 'mock' }))

    return NextResponse.json(
      { prices, updatedAt: new Date().toISOString() },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  }
}