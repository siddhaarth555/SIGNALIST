import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import Watchlist from '@/models/Watchlist'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json({ items: [] })
    await connectDB()
    const items = await Watchlist.find({ userId: session.user.id }).sort({ createdAt: -1 })
    return NextResponse.json({ items })
  } catch {
    return NextResponse.json({ items: [] })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { ticker, companyName } = await req.json()
    if (!ticker || !companyName) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    await connectDB()
    const item = await Watchlist.create({ userId: session.user.id, ticker: ticker.toUpperCase(), companyName })
    return NextResponse.json({ item }, { status: 201 })
  } catch (e: any) {
    if (e.code === 11000) return NextResponse.json({ error: 'Already in watchlist' }, { status: 409 })
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { searchParams } = new URL(req.url)
    const ticker = searchParams.get('ticker')
    if (!ticker) return NextResponse.json({ error: 'Missing ticker' }, { status: 400 })
    await connectDB()
    await Watchlist.deleteOne({ userId: session.user.id, ticker: ticker.toUpperCase() })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}