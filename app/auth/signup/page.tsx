'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { TrendingUp, Eye, EyeOff } from 'lucide-react'

const COUNTRIES = ['India', 'Australia', 'Canada', 'United Kingdom', 'United States', 'Singapore', 'UAE', 'Other']
const GOALS = ['Growth', 'Income', 'Preservation', 'Speculation']
const RISK = ['Conservative', 'Moderate', 'Aggressive']
const INDUSTRIES = ['Technology', 'Healthcare', 'Finance', 'Energy', 'Consumer', 'Real Estate', 'Industrials']

export default function SignupPage() {
  const router = useRouter()
  const [form, setForm] = useState({
  name: '', email: '', country: 'India', password: '',
  
    investmentGoals: 'Growth', riskTolerance: '', preferredIndustry: '',
  })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Registration failed'); return }
      router.push('/auth/login?registered=true')
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Form side */}
      <div className="w-full lg:w-[420px] flex flex-col justify-center px-8 py-12 bg-background">
        <div className="mb-8">
          <Link href="/" className="flex items-center gap-2 mb-8">
            <div className="w-7 h-7 bg-primary rounded-md flex items-center justify-center">
              <TrendingUp size={16} className="text-black" />
            </div>
            <span className="font-semibold text-sm">Signalist</span>
          </Link>
          <h1 className="text-2xl font-bold mb-1">Sign Up & Personalize</h1>
          <p className="text-sm text-textSecondary">Start your investing journey</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-textSecondary mb-1.5 block">Full Name</label>
            <input className="input-dark" placeholder="John Smith" value={form.name} onChange={(e) => set('name', e.target.value)} required />
          </div>
          <div>
            <label className="text-xs text-textSecondary mb-1.5 block">Email</label>
            <input className="input-dark" type="email" placeholder="Enter your email" value={form.email} onChange={(e) => set('email', e.target.value)} required />
          </div>
          <div>
            <label className="text-xs text-textSecondary mb-1.5 block">Country</label>
            <select className="input-dark" value={form.country} onChange={(e) => set('country', e.target.value)}>
              {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <p className="text-xs text-textMuted mt-1">Helps us show market data and news relevant to you.</p>
          </div>
          <div>
            <label className="text-xs text-textSecondary mb-1.5 block">Password</label>
            <div className="relative">
              <input
                className="input-dark pr-10"
                type={showPw ? 'text' : 'password'}
                placeholder="Enter a strong password"
                value={form.password}
                onChange={(e) => set('password', e.target.value)}
                required minLength={8}
              />
              <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-textSecondary">
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
          <div>
            <label className="text-xs text-textSecondary mb-1.5 block">Investment Goals</label>
            <select className="input-dark" value={form.investmentGoals} onChange={(e) => set('investmentGoals', e.target.value)}>
              {GOALS.map((g) => <option key={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-textSecondary mb-1.5 block">Risk Tolerance</label>
            <select className="input-dark" value={form.riskTolerance} onChange={(e) => set('riskTolerance', e.target.value)}>
              <option value="">Select your risk level</option>
              {RISK.map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-textSecondary mb-1.5 block">Preferred Industry</label>
            <select className="input-dark" value={form.preferredIndustry} onChange={(e) => set('preferredIndustry', e.target.value)}>
              <option value="">Select your preferred industry</option>
              {INDUSTRIES.map((i) => <option key={i}>{i}</option>)}
            </select>
          </div>

          {error && <p className="text-xs text-red bg-red/10 rounded-lg px-3 py-2">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-black font-semibold py-3 rounded-xl text-sm hover:bg-primaryHover transition-colors disabled:opacity-50 mt-2"
          >
            {loading ? 'Creating account…' : 'Start Your Investing Journey'}
          </button>
        </form>

        <p className="text-center text-xs text-textSecondary mt-6">
          Already have an account?{' '}
          <Link href="/auth/login" className="text-primary hover:underline">Log In</Link>
        </p>
      </div>

      {/* Promo side */}
      <div className="hidden lg:flex flex-1 bg-surface border-l border-border flex-col items-center justify-center p-12">
        <blockquote className="max-w-md">
          <p className="text-2xl font-semibold leading-snug mb-6">
            "Signalist turned my watchlist into a winning list. The alerts are spot-on, and I feel more confident making moves in the market"
          </p>
          <footer>
            <p className="font-medium">— Ethan R.</p>
            <p className="text-sm text-textSecondary">Retail Investor</p>
            <div className="flex gap-1 mt-2">
              {[1,2,3,4,5].map((s) => (
                <svg key={s} width="14" height="14" viewBox="0 0 24 24" fill="#F5C518"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
              ))}
            </div>
          </footer>
        </blockquote>
        <div className="mt-12 w-full max-w-md bg-background rounded-2xl border border-border p-4 opacity-60">
          <div className="h-3 bg-surfaceHover rounded mb-3 w-1/3" />
          <div className="h-24 bg-surfaceHover rounded mb-3" />
          <div className="h-3 bg-surfaceHover rounded w-2/3" />
        </div>
      </div>
    </div>
  )
}
