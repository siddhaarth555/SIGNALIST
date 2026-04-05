'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import { BarChart2, Search, Star, TrendingUp, Map, Calendar, GitCompare, LogOut, User, Menu, X, Sun, Moon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useState } from 'react'

const navLinks = [
  { href: '/dashboard', label: 'Dashboard', icon: BarChart2 },
  { href: '/search',    label: 'Search',    icon: Search },
  { href: '/watchlist', label: 'Watchlist', icon: Star },
  { href: '/heatmap',   label: 'Heatmap',   icon: Map },
  { href: '/ipo',       label: 'IPO',       icon: Calendar },
  { href: '/compare',   label: 'Compare',   icon: GitCompare },
]

export default function Navbar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dark, setDark] = useState(true)

  const toggleTheme = () => {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
    localStorage.setItem('theme', next ? 'dark' : 'light')
  }

  return (
    <>
      <nav className="sticky top-0 z-50 backdrop-blur-md border-b" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-2 shrink-0">
            <div className="w-7 h-7 rounded-md flex items-center justify-center" style={{ background: 'var(--primary)' }}>
              <TrendingUp size={16} className="text-white" />
            </div>
            <span className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>Signalist</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-0.5">
            {navLinks.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                style={pathname === href
                  ? { background: 'var(--primary)', color: '#fff' }
                  : { color: 'var(--text-secondary)' }
                }
              >
                <Icon size={13} />{label}
              </Link>
            ))}
          </div>

          {/* Right */}
          <div className="flex items-center gap-2">
            <button onClick={toggleTheme} className="p-2 rounded-lg transition-colors"
              style={{ color: 'var(--text-secondary)', background: 'var(--surface-hover)' }}>
              {dark ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            {/* User — desktop */}
            <div className="relative hidden md:block">
              <button onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs"
                style={{ color: 'var(--text-primary)', background: 'var(--surface-hover)' }}>
                <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: 'var(--primary)' }}>
                  <User size={11} className="text-white" />
                </div>
                {session?.user?.name?.split(' ')[0] || 'Account'}
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-11 w-52 rounded-xl shadow-2xl overflow-hidden z-50 border"
                  style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                  <div className="px-4 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
                    <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{session?.user?.name}</p>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{session?.user?.email}</p>
                  </div>
                  <button onClick={() => { setMenuOpen(false); signOut({ callbackUrl: '/auth/login' }) }}
                    className="w-full flex items-center gap-2 px-4 py-3 text-sm hover:bg-red-500/10 transition-colors"
                    style={{ color: 'var(--text-secondary)' }}>
                    <LogOut size={14} />Sign out
                  </button>
                </div>
              )}
            </div>

            {/* Mobile hamburger */}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-lg"
              style={{ color: 'var(--text-secondary)', background: 'var(--surface-hover)' }}>
              {mobileOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t animate-fade-in" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
            <div className="px-4 py-3 space-y-1">
              {navLinks.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors"
                  style={pathname === href ? { background: 'var(--primary)', color: '#fff' } : { color: 'var(--text-secondary)' }}>
                  <Icon size={16} />{label}
                </Link>
              ))}
              <div className="pt-2" style={{ borderTop: '1px solid var(--border)' }}>
                <p className="px-3 py-1 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{session?.user?.name}</p>
                <button onClick={() => signOut({ callbackUrl: '/auth/login' })}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-colors">
                  <LogOut size={16} />Sign out
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>
      {(menuOpen || mobileOpen) && <div className="fixed inset-0 z-40" onClick={() => { setMenuOpen(false); setMobileOpen(false) }} />}
    </>
  )
}