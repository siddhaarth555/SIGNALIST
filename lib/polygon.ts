const BASE_URL = 'https://api.polygon.io'
const API_KEY = process.env.POLYGON_API_KEY

// For Indian markets, you can swap to a free Indian API like:
// https://www.nseindia.com (scraping) or https://rapidapi.com/suneetk92/api/latest-stock-price
// For now we use Polygon for US-listed Indian ADRs + rich mock NSE data

export async function searchTickers(query: string) {
  try {
    const res = await fetch(
      `${BASE_URL}/v3/reference/tickers?search=${query}&active=true&sort=ticker&order=asc&limit=10&apiKey=${API_KEY}`
    )
    return res.json()
  } catch { return { results: [] } }
}

export async function getMarketNews() {
  try {
    const res = await fetch(
      `${BASE_URL}/v2/reference/news?limit=10&order=desc&sort=published_utc&apiKey=${API_KEY}`
    )
    return res.json()
  } catch { return { results: [] } }
}

export async function getAggregates(ticker: string, multiplier: number, timespan: string, from: string, to: string) {
  try {
    const res = await fetch(
      `${BASE_URL}/v2/aggs/ticker/${ticker}/range/${multiplier}/${timespan}/${from}/${to}?adjusted=true&sort=asc&apiKey=${API_KEY}`
    )
    return res.json()
  } catch { return { results: [] } }
}

export async function getTickerDetails(ticker: string) {
  try {
    const res = await fetch(`${BASE_URL}/v3/reference/tickers/${ticker}?apiKey=${API_KEY}`)
    return res.json()
  } catch { return {} }
}

export async function getStockSnapshot(ticker: string) {
  try {
    const res = await fetch(
      `${BASE_URL}/v2/snapshot/locale/us/markets/stocks/tickers/${ticker}?apiKey=${API_KEY}`
    )
    return res.json()
  } catch { return {} }
}

// Indian NSE mock data (prices in INR)
export const MOCK_STOCKS = [
  { ticker: 'RELIANCE',   name: 'Reliance Industries Ltd',          price: 1187.10, change: 12.35,  changePercent: 1.05,  marketCap: 16050000000000, volume: 8234000,  peRatio: 22.1 },
  { ticker: 'TCS',        name: 'Tata Consultancy Services',        price: 3416.75, change: -28.40, changePercent: -0.82, marketCap: 12340000000000, volume: 2341000,  peRatio: 28.9 },
  { ticker: 'HDFCBANK',   name: 'HDFC Bank Ltd',                    price: 1889.90, change: 18.60,  changePercent: 0.99,  marketCap: 14380000000000, volume: 11234000, peRatio: 19.4 },
  { ticker: 'INFY',       name: 'Infosys Ltd',                      price: 1478.30, change: -11.25, changePercent: -0.75, marketCap: 6150000000000,  volume: 6789000,  peRatio: 23.6 },
  { ticker: 'ICICIBANK',  name: 'ICICI Bank Ltd',                   price: 1368.55, change: 14.80,  changePercent: 1.09,  marketCap: 9630000000000,  volume: 14532000, peRatio: 17.8 },
  { ticker: 'HINDUNILVR', name: 'Hindustan Unilever Ltd',           price: 2245.40, change: -9.75,  changePercent: -0.43, marketCap: 5270000000000,  volume: 1987000,  peRatio: 52.3 },
  { ticker: 'SBIN',       name: 'State Bank of India',              price: 776.80,  change: 6.45,   changePercent: 0.84,  marketCap: 6920000000000,  volume: 23456000, peRatio: 9.8  },
  { ticker: 'BAJFINANCE', name: 'Bajaj Finance Ltd',                price: 8724.35, change: 95.20,  changePercent: 1.10,  marketCap: 5270000000000,  volume: 1654000,  peRatio: 31.2 },
  { ticker: 'WIPRO',      name: 'Wipro Ltd',                        price: 242.80,  change: -3.15,  changePercent: -1.28, marketCap: 2530000000000,  volume: 8923000,  peRatio: 18.4 },
  { ticker: 'ADANIENT',   name: 'Adani Enterprises Ltd',            price: 2184.70, change: 31.45,  changePercent: 1.46,  marketCap: 2490000000000,  volume: 3421000,  peRatio: 54.7 },
  { ticker: 'MARUTI',     name: 'Maruti Suzuki India Ltd',          price: 11498.60,change: 87.30,  changePercent: 0.77,  marketCap: 3480000000000,  volume: 876000,   peRatio: 27.3 },
  { ticker: 'TATAMOTORS', name: 'Tata Motors Ltd',                  price: 614.45,  change: -8.90,  changePercent: -1.43, marketCap: 2260000000000,  volume: 18765000, peRatio: 7.2  },
  { ticker: 'SUNPHARMA',  name: 'Sun Pharmaceutical Industries',    price: 1698.25, change: 19.60,  changePercent: 1.17,  marketCap: 4070000000000,  volume: 3456000,  peRatio: 38.4 },
  { ticker: 'ONGC',       name: 'Oil & Natural Gas Corporation',    price: 232.45,  change: 2.80,   changePercent: 1.22,  marketCap: 2930000000000,  volume: 34567000, peRatio: 6.8  },
  { ticker: 'NTPC',       name: 'NTPC Ltd',                         price: 354.60,  change: -2.35,  changePercent: -0.66, marketCap: 3440000000000,  volume: 21345000, peRatio: 16.2 },
]
export const INDIAN_SEARCH_RESULTS = [
  { ticker: 'RELIANCE', name: 'Reliance Industries Ltd', market: 'NSE', type: 'EQ' },
  { ticker: 'TCS', name: 'Tata Consultancy Services', market: 'NSE', type: 'EQ' },
  { ticker: 'HDFCBANK', name: 'HDFC Bank Ltd', market: 'NSE', type: 'EQ' },
  { ticker: 'INFY', name: 'Infosys Ltd', market: 'NSE', type: 'EQ' },
  { ticker: 'ICICIBANK', name: 'ICICI Bank Ltd', market: 'NSE', type: 'EQ' },
  { ticker: 'SBIN', name: 'State Bank of India', market: 'NSE', type: 'EQ' },
  { ticker: 'BAJFINANCE', name: 'Bajaj Finance Ltd', market: 'NSE', type: 'EQ' },
  { ticker: 'MARUTI', name: 'Maruti Suzuki India Ltd', market: 'NSE', type: 'EQ' },
  { ticker: 'TATAMOTORS', name: 'Tata Motors Ltd', market: 'NSE', type: 'EQ' },
  { ticker: 'WIPRO', name: 'Wipro Ltd', market: 'NSE', type: 'EQ' },
  { ticker: 'HINDUNILVR', name: 'Hindustan Unilever Ltd', market: 'NSE', type: 'EQ' },
  { ticker: 'SUNPHARMA', name: 'Sun Pharmaceutical Industries', market: 'NSE', type: 'EQ' },
  { ticker: 'ADANIENT', name: 'Adani Enterprises Ltd', market: 'NSE', type: 'EQ' },
  { ticker: 'ONGC', name: 'Oil & Natural Gas Corporation', market: 'NSE', type: 'EQ' },
  { ticker: 'NTPC', name: 'NTPC Ltd', market: 'NSE', type: 'EQ' },
  { ticker: 'KOTAKBANK', name: 'Kotak Mahindra Bank', market: 'NSE', type: 'EQ' },
  { ticker: 'LT', name: 'Larsen & Toubro Ltd', market: 'NSE', type: 'EQ' },
  { ticker: 'AXISBANK', name: 'Axis Bank Ltd', market: 'NSE', type: 'EQ' },
  { ticker: 'ITC', name: 'ITC Ltd', market: 'NSE', type: 'EQ' },
  { ticker: 'POWERGRID', name: 'Power Grid Corporation', market: 'NSE', type: 'EQ' },
]