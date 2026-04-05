'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { TrendingUp, Eye, EyeOff } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const params = useSearchParams()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res = await signIn('credentials', {
      email: form.email,
      password: form.password,
      redirect: false,
    })
    setLoading(false)
    if (res?.error) { setError('Invalid email or password'); return }
    router.push('/dashboard')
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
          <h1 className="text-2xl font-bold mb-1">Log In Your Account</h1>
          {params.get('registered') && (
            <p className="text-xs text-green bg-green/10 rounded-lg px-3 py-2 mt-2">Account created! Sign in to continue.</p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-textSecondary mb-1.5 block">Email</label>
            <input
              className="input-dark"
              type="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="text-xs text-textSecondary mb-1.5 block">Password</label>
            <div className="relative">
              <input
                className="input-dark pr-10"
                type={showPw ? 'text' : 'password'}
                placeholder="Enter a strong password"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                required
              />
              <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-textSecondary">
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {error && <p className="text-xs text-red bg-red/10 rounded-lg px-3 py-2">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-black font-semibold py-3 rounded-xl text-sm hover:bg-primaryHover transition-colors disabled:opacity-50"
          >
            {loading ? 'Signing in…' : 'Log In'}
          </button>
        </form>

        <p className="text-center text-xs text-textSecondary mt-6">
          Don't have an account?{' '}
          <Link href="/auth/signup" className="text-primary hover:underline">Sign Up</Link>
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
      </div>
    </div>
  )
}
