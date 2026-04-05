import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import Watchlist from '@/models/Watchlist'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ items: [] }, { status: 200 })
    }
    await connectDB()
    const items = await Watchlist.find({ userId: session.user.id }).sort({ createdAt: -1 }).lean()
    return NextResponse.json({ items })
  } catch (e) {
    console.error('Watchlist GET error:', e)
    return NextResponse.json({ items: [] })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json({ error: 'Not logged in' }, { status: 401 })
    const body = await req.json()
    const { ticker, companyName } = body
    if (!ticker || !companyName) return NextResponse.json({ error: 'Missing ticker or name' }, { status: 400 })
    await connectDB()
    const existing = await Watchlist.findOne({ userId: session.user.id, ticker: ticker.toUpperCase() })
    if (existing) return NextResponse.json({ error: 'Already in watchlist' }, { status: 409 })
    const item = await Watchlist.create({
      userId: session.user.id,
      ticker: ticker.toUpperCase(),
      companyName,
    })
    return NextResponse.json({ item }, { status: 201 })
  } catch (e) {
    console.error('Watchlist POST error:', e)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json({ error: 'Not logged in' }, { status: 401 })
    const { searchParams } = new URL(req.url)
    const ticker = searchParams.get('ticker')
    if (!ticker) return NextResponse.json({ error: 'No ticker' }, { status: 400 })
    await connectDB()
    await Watchlist.deleteOne({ userId: session.user.id, ticker: ticker.toUpperCase() })
    return NextResponse.json({ success: true })
  } catch (e) {
    console.error('Watchlist DELETE error:', e)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
