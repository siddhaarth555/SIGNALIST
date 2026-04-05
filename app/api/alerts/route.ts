import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import Alert from '@/models/Alert'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await connectDB()
  const alerts = await Alert.find({ userId: session.user.id }).sort({ createdAt: -1 })
  return NextResponse.json({ alerts })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { ticker, companyName, alertType, condition, targetValue, frequency } = body

  if (!ticker || !alertType || !condition || targetValue === undefined) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }

  await connectDB()
  const alert = await Alert.create({
    userId: session.user.id,
    ticker: ticker.toUpperCase(),
    companyName: companyName || ticker,
    alertType,
    condition,
    targetValue: parseFloat(targetValue),
    frequency: frequency || 'once',
  })

  return NextResponse.json({ alert }, { status: 201 })
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

  await connectDB()
  await Alert.deleteOne({ _id: id, userId: session.user.id })
  return NextResponse.json({ success: true })
}
