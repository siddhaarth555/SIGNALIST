'use client'
import { useState } from 'react'
import { X, Bell } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
  ticker: string
  companyName: string
  currentPrice?: number
  onClose: () => void
  onCreated?: () => void
}

export default function AlertModal({ ticker, companyName, currentPrice, onClose, onCreated }: Props) {
  const [alertType, setAlertType] = useState<'price' | 'volume'>('price')
  const [condition, setCondition] = useState<'above' | 'below'>('above')
  const [targetValue, setTargetValue] = useState(currentPrice?.toFixed(2) || '')
  const [frequency, setFrequency] = useState<'once' | 'always'>('once')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async () => {
    if (!targetValue) { setError('Enter a target value'); return }
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticker, companyName, alertType, condition, targetValue, frequency }),
      })
      if (!res.ok) { const d = await res.json(); setError(d.error || 'Failed'); return }
      onCreated?.()
      onClose()
    } catch {
      setError('Network error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-surface border border-border rounded-2xl w-full max-w-md shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center gap-2">
            <Bell size={16} className="text-primary" />
            <h2 className="font-semibold text-sm">Price Alert</h2>
          </div>
          <button onClick={onClose} className="text-textSecondary hover:text-textPrimary transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Ticker */}
          <div>
            <label className="text-xs text-textSecondary mb-1.5 block">Stock symbol</label>
            <input value={`${ticker} — ${companyName}`} readOnly className="input-dark opacity-60 cursor-not-allowed" />
          </div>

          {/* Alert type */}
          <div>
            <label className="text-xs text-textSecondary mb-1.5 block">Alert type</label>
            <div className="flex gap-2">
              {(['price', 'volume'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setAlertType(t)}
                  className={cn(
                    'flex-1 py-2 rounded-lg text-sm font-medium transition-colors capitalize',
                    alertType === t ? 'bg-primary text-black' : 'bg-surfaceHover text-textSecondary hover:text-textPrimary'
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Condition */}
          <div>
            <label className="text-xs text-textSecondary mb-1.5 block">Condition</label>
            <div className="flex gap-2">
              {(['above', 'below'] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setCondition(c)}
                  className={cn(
                    'flex-1 py-2 rounded-lg text-sm font-medium transition-colors capitalize',
                    condition === c ? 'bg-primary text-black' : 'bg-surfaceHover text-textSecondary hover:text-textPrimary'
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Target value */}
          <div>
            <label className="text-xs text-textSecondary mb-1.5 block">
              {alertType === 'price' ? 'Target price (₹)' : 'Target volume'}
            </label>
            <input
              type="number"
              value={targetValue}
              onChange={(e) => setTargetValue(e.target.value)}
              placeholder={alertType === 'price' ? 'e.g. 3000.00' : 'e.g. 5000000'}
              className="input-dark"
            />
          </div>

          {/* Frequency */}
          <div>
            <label className="text-xs text-textSecondary mb-1.5 block">Frequency</label>
            <div className="flex gap-2">
              {(['once', 'always'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFrequency(f)}
                  className={cn(
                    'flex-1 py-2 rounded-lg text-sm font-medium transition-colors capitalize',
                    frequency === f ? 'bg-primary text-black' : 'bg-surfaceHover text-textSecondary hover:text-textPrimary'
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-xs text-red">{error}</p>}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-primary text-black font-semibold py-3 rounded-xl text-sm hover:bg-primaryHover transition-colors disabled:opacity-50"
          >
            {loading ? 'Creating…' : 'Create Alert'}
          </button>
        </div>
      </div>
    </div>
  )
}
