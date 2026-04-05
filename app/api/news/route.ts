import { NextResponse } from 'next/server'

const INDIAN_NEWS = [
  { id: '1', headline: 'RBI keeps repo rate unchanged at 6.5% for seventh consecutive time amid inflation concerns', source: 'Economic Times', url: '#', publishedAt: new Date(Date.now() - 3600000).toISOString(), tickers: ['HDFCBANK', 'SBIN'] },
  { id: '2', headline: 'Reliance Industries Q3 results: Net profit rises 11% to ₹21,930 crore, beats estimates', source: 'Mint', url: '#', publishedAt: new Date(Date.now() - 7200000).toISOString(), tickers: ['RELIANCE'] },
  { id: '3', headline: 'Nifty 50 crosses 24,000 mark for the first time as FII inflows surge in January', source: 'Business Standard', url: '#', publishedAt: new Date(Date.now() - 10800000).toISOString(), tickers: ['TCS', 'INFY'] },
  { id: '4', headline: 'TCS wins $1.5 billion deal with UK government for digital transformation project', source: 'NDTV Profit', url: '#', publishedAt: new Date(Date.now() - 14400000).toISOString(), tickers: ['TCS'] },
  { id: '5', headline: 'Bajaj Finance reports 28% YoY growth in AUM, asset quality remains stable', source: 'Financial Express', url: '#', publishedAt: new Date(Date.now() - 18000000).toISOString(), tickers: ['BAJFINANCE'] },
  { id: '6', headline: 'Adani Group stocks rally as Hindenburg report impact fades, MSCI retains weightage', source: 'Moneycontrol', url: '#', publishedAt: new Date(Date.now() - 21600000).toISOString(), tickers: ['ADANIENT'] },
  { id: '7', headline: 'India GDP growth forecast raised to 7.2% for FY25 by IMF on strong domestic demand', source: 'Reuters India', url: '#', publishedAt: new Date(Date.now() - 25200000).toISOString(), tickers: [] },
  { id: '8', headline: 'SEBI tightens F&O rules: Weekly expiry limited to one index per exchange from Feb 2025', source: 'Economic Times', url: '#', publishedAt: new Date(Date.now() - 28800000).toISOString(), tickers: [] },
]

export async function GET() {
  return NextResponse.json({ news: INDIAN_NEWS })
}