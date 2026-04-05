'use client'
import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import AlertModal from '@/components/alerts/AlertModal'
import { Star, Bell, Trash2, Plus, RefreshCw, TrendingUp, TrendingDown } from 'lucide-react'
import { formatPrice, isPositive } from '@/lib/utils'

export default function WatchlistPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [watchlist, setWatchlist] = useState<any[]>([])
  const [livePrices, setLivePrices] = useState<Record<string, any>>({})
  const [alerts, setAlerts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'watchlist' | 'alerts'>('watchlist')
  const [alertModal, setAlertModal] = useState<{ ticker: string; name: string } | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/auth/login')
  }, [status, router])

  const loadData = useCallback(async () => {
    try {
      const [wlRes, alRes] = await Promise.all([
        fetch('/api/watchlist').then(r => r.ok ? r.json() : { items: [] }),
        fetch('/api/alerts').then(r => r.ok ? r.json() : { alerts: [] }),
      ])
      setWatchlist(wlRes.items || [])
      setAlerts(alRes.alerts || [])
    } catch {
      setWatchlist([])
      setAlerts([])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    if (status === 'authenticated') loadData()
  }, [status, loadData])

  useEffect(() => {
    if (watchlist.length === 0) return
    const tickers = watchlist.map((i: any) => i.ticker).join(',')
    fetch(`/api/prices?tickers=${tickers}`)
      .then(r => r.ok ? r.json() : { prices: [] })
      .then(d => {
        const map: Record<string, any> = {}
        ;(d.prices || []).forEach((p: any) => { map[p.ticker] = p })
        setLivePrices(map)
      })
      .catch(() => {})
  }, [watchlist])

  const removeFromWatchlist = async (ticker: string) => {
    await fetch(`/api/watchlist?ticker=${ticker}`, { method: 'DELETE' })
    setWatchlist(prev => prev.filter((i: any) => i.ticker !== ticker))
  }

  const deleteAlert = async (id: string) => {
    await fetch(`/api/alerts?id=${id}`, { method: 'DELETE' })
    setAlerts(prev => prev.filter((a: any) => a._id !== id))
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <RefreshCw size={20} className="animate-spin" style={{ color: 'var(--primary)' }} />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Watchlist & Alerts
          </h1>
          <button
            onClick={() => router.push('/search')}
            className="flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl text-black"
            style={{ background: 'var(--primary)' }}
          >
            <Plus size={14} />
            Add Stock
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 p-1 rounded-xl w-fit"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          {[
            { key: 'watchlist', label: `Watchlist (${watchlist.length})`, icon: Star },
            { key: 'alerts',    label: `Alerts (${alerts.length})`,       icon: Bell },
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key as any)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              style={activeTab === key
                ? { background: 'var(--primary)', color: '#000' }
                : { color: 'var(--text-secondary)' }
              }
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>

        {/* Watchlist Tab */}
        {activeTab === 'watchlist' && (
          <div>
            {watchlist.length === 0 ? (
              <div className="card text-center py-16">
                <Star size={36} className="mx-auto mb-3 opacity-20" style={{ color: 'var(--text-secondary)' }} />
                <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>
                  Your watchlist is empty
                </p>
                <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>
                  Search for any NSE stock and click Add to Watchlist
                </p>
                <button
                  onClick={() => router.push('/search')}
                  className="text-sm font-semibold hover:underline"
                  style={{ color: 'var(--primary)' }}
                >
                  Search stocks →
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {watchlist.map((item: any) => {
                  const live = livePrices[item.ticker]
                  const pos  = live ? isPositive(live.change) : true
                  return (
                    <div
                      key={item._id}
                      className="card flex items-center gap-4"
                    >
                      {/* Icon */}
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-mono font-bold text-xs"
                        style={{ background: 'var(--surface-hover)', color: 'var(--primary)' }}
                      >
                        {item.ticker.slice(0, 2)}
                      </div>

                      {/* Name — clickable */}
                      <div
                        className="flex-1 min-w-0 cursor-pointer"
                        onClick={() => router.push(`/stock/${item.ticker}`)}
                      >
                        <p className="font-semibold text-sm truncate"
                          style={{ color: 'var(--text-primary)' }}>
                          {item.companyName}
                        </p>
                        <p className="text-xs font-mono"
                          style={{ color: 'var(--primary)' }}>
                          {item.ticker} · NSE
                        </p>
                      </div>

                      {/* Live price */}
                      {live ? (
                        <div className="text-right hidden sm:block shrink-0">
                          <p className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                            {formatPrice(live.price)}
                          </p>
                          <p className={`text-xs flex items-center justify-end gap-0.5 font-medium ${pos ? 'text-green-500' : 'text-red-500'}`}>
                            {pos ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                            {pos ? '+' : ''}{live.change?.toFixed(2)} ({pos ? '+' : ''}{live.changePercent?.toFixed(2)}%)
                          </p>
                        </div>
                      ) : (
                        <div className="text-right hidden sm:block shrink-0">
                          <div className="h-4 w-20 rounded mb-1 shimmer" />
                          <div className="h-3 w-16 rounded shimmer" />
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => setAlertModal({ ticker: item.ticker, name: item.companyName })}
                          className="p-2 rounded-lg transition-colors hover:opacity-70"
                          style={{ color: 'var(--text-secondary)' }}
                          title="Set price alert"
                        >
                          <Bell size={15} />
                        </button>
                        <button
                          onClick={() => removeFromWatchlist(item.ticker)}
                          className="p-2 rounded-lg transition-colors hover:text-red-500"
                          style={{ color: 'var(--text-secondary)' }}
                          title="Remove from watchlist"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* Alerts Tab */}
        {activeTab === 'alerts' && (
          <div>
            {alerts.length === 0 ? (
              <div className="card text-center py-16">
                <Bell size={36} className="mx-auto mb-3 opacity-20" style={{ color: 'var(--text-secondary)' }} />
                <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>No alerts set yet</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Open any stock page and click the Alert button
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {alerts.map((alert: any) => (
                  <div key={alert._id} className="card flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="font-mono text-xs font-bold"
                          style={{ color: 'var(--primary)' }}>
                          {alert.ticker}
                        </span>
                        <span
                          className="text-xs px-2 py-0.5 rounded-full font-semibold"
                          style={{
                            background: alert.condition === 'above'
                              ? 'rgba(0,192,118,0.1)' : 'rgba(255,71,87,0.1)',
                            color: alert.condition === 'above' ? '#00c076' : '#ff4757',
                          }}
                        >
                          {alert.condition === 'above' ? '▲ Above' : '▼ Below'} {formatPrice(alert.targetValue)}
                        </span>
                        {alert.triggered && (
                          <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                            style={{ background: 'rgba(245,197,24,0.1)', color: 'var(--primary)' }}>
                            Triggered
                          </span>
                        )}
                      </div>
                      <p className="text-xs capitalize"
                        style={{ color: 'var(--text-secondary)' }}>
                        {alert.companyName} · {alert.alertType} · notify {alert.frequency}
                      </p>
                    </div>
                    <button
                      onClick={() => deleteAlert(alert._id)}
                      className="p-2 rounded-lg transition-colors hover:text-red-500 shrink-0"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {alertModal && (
        <AlertModal
          ticker={alertModal.ticker}
          companyName={alertModal.name}
          onClose={() => setAlertModal(null)}
          onCreated={loadData}
        />
      )}
    </div>
  )
}