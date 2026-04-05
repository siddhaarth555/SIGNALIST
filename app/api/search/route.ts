import { NextRequest, NextResponse } from 'next/server'
import { INDIAN_SEARCH_RESULTS } from '@/lib/polygon'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const query = searchParams.get('q') || ''

  if (!query || query.length < 1) return NextResponse.json({ results: [] })

  const filtered = INDIAN_SEARCH_RESULTS.filter(
    (r) =>
      r.ticker.toLowerCase().includes(query.toLowerCase()) ||
      r.name.toLowerCase().includes(query.toLowerCase())
  )
  return NextResponse.json({ results: filtered })
}