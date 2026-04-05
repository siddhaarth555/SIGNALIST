'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import { Calendar, Clock, CheckCircle, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react'

const IPOS = [
  {
    company: 'Ola Electric Mobility', ticker: 'OLAELEC', sector: 'Electric Vehicles',
    priceRange: '₹72 – ₹76', lotSize: 195, issueSize: '₹6,145 Cr',
    openDate: '2025-08-02', closeDate: '2025-08-06', listingDate: '2025-08-09',
    status: 'upcoming', gmp: '+₹18', subscription: null, rating: 'Apply',
    about: 'Leading electric two-wheeler manufacturer in India with pan-India service network.',
  },
  {
    company: 'Bajaj Housing Finance', ticker: 'BAJAJHFL', sector: 'Housing Finance',
    priceRange: '₹66 – ₹70', lotSize: 214, issueSize: '₹6,560 Cr',
    openDate: '2025-07-09', closeDate: '2025-07-11', listingDate: '2025-07-16',
    status: 'open', gmp: '+₹42', subscription: '63.61x', rating: 'Apply',
    about: 'Subsidiary of Bajaj Finance providing home loans and LAP.',
  },
  {
    company: 'Waaree Energies', ticker: 'WAAREEENER', sector: 'Solar Energy',
    priceRange: '₹1,427 – ₹1,503', lotSize: 9, issueSize: '₹4,321 Cr',
    openDate: '2025-06-21', closeDate: '2025-06-24', listingDate: '2025-06-28',
    status: 'listed', gmp: '+₹890', subscription: '76.34x', rating: 'Strong Buy',
    listingGain: '+69.2%',
    about: "India's largest solar panel manufacturer with 12 GW capacity.",
  },
  {
    company: 'Hyundai Motor India', ticker: 'HYUNDAI', sector: 'Automobiles',
    priceRange: '₹1,865 – ₹1,960', lotSize: 7, issueSize: '₹27,870 Cr',
    openDate: '2025-08-15', closeDate: '2025-08-17', listingDate: '2025-08-22',
    status: 'upcoming', gmp: '+₹120', subscription: null, rating: 'Apply',
    about: "India's second largest passenger vehicle manufacturer.",
  },
  {
    company: 'Blackbuck (Zinka Logistics)', ticker: 'BLACKBUCK', sector: 'Logistics Tech',
    priceRange: '₹259 – ₹273', lotSize: 54, issueSize: '₹1,114 Cr',
    openDate: '2025-08-25', closeDate: '2025-08-28', listingDate: '2025-09-02',
    status: 'upcoming', gmp: '+₹35', subscription: null, rating: 'Apply',
    about: "India's largest trucking platform with over 1 million truck operators.",
  },
  {
    company: 'Sagility India', ticker: 'SAGILITY', sector: 'Healthcare IT',
    priceRange: '₹28 – ₹30', lotSize: 500, issueSize: '₹2,106 Cr',
    openDate: '2025-05-05', closeDate: '2025-05-07', listingDate: '2025-05-12',
    status: 'listed', gmp: '+₹8', subscription: '3.20x', rating: 'Neutral',
    listingGain: '+3.9%',
    about: 'US healthcare-focused BPO company spun off from Hinduja Global Solutions.',
  },
]

const STATUS: Record<string, { label: string; color: string; bg: string }> = {
  upcoming: { label: 'Upcoming', color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
  open:     { label: '🟢 Open Now', color: '#00c076', bg: 'rgba(0,192,118,0.1)' },
  listed:   { label: '✓ Listed', color: '#94a3b8', bg: 'rgba(148,163,184,0.1)' },
}

type Filter = 'all' | 'upcoming' | 'open' | 'listed'

export default function IPOPage() {
  const [filter, setFilter] = useState<Filter>('all')
  const [expanded, setExpanded] = useState<string | null>(null)

  const filtered = filter === 'all' ? IPOS : IPOS.filter(i => i.status === filter)

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>IPO Calendar</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Upcoming, open and recently listed NSE/BSE IPOs</p>
          </div>
          <Calendar size={20} style={{ color: 'var(--primary)' }} />
        </div>

        <div className="flex gap-2 mb-6 flex-wrap">
          {(['all', 'upcoming', 'open', 'listed'] as Filter[]).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className="px-4 py-1.5 rounded-full text-xs font-medium capitalize border transition-colors"
              style={filter === f
                ? { background: 'var(--primary)', color: '#fff', borderColor: 'var(--primary)' }
                : { borderColor: 'var(--border)', color: 'var(--text-secondary)', background: 'transparent' }}>
              {f === 'all' ? 'All IPOs' : f === 'open' ? '🟢 Open Now' : f === 'upcoming' ? '🔵 Upcoming' : '✓ Listed'}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {filtered.map(ipo => {
            const st = STATUS[ipo.status]
            const isOpen = expanded === ipo.ticker
            return (
              <div key={ipo.ticker} className="card">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 cursor-pointer"
                  onClick={() => setExpanded(isOpen ? null : ipo.ticker)}>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{ipo.company}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                        style={{ color: st.color, background: st.bg }}>{st.label}</span>
                      {'listingGain' in ipo && (
                        <span className="text-xs px-2 py-0.5 rounded-full font-medium text-green-500 bg-green-500/10">
                          {(ipo as any).listingGain} listing
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2 text-xs flex-wrap" style={{ color: 'var(--text-secondary)' }}>
                      <span className="font-mono font-bold" style={{ color: 'var(--primary)' }}>{ipo.ticker}</span>
                      <span>·</span><span>{ipo.sector}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-right sm:text-center shrink-0">
                    {[
                      { label: 'Price Range', value: ipo.priceRange },
                      { label: 'Issue Size', value: ipo.issueSize },
                      { label: 'GMP', value: ipo.gmp, green: ipo.gmp.startsWith('+') },
                      { label: 'Subscription', value: ipo.subscription || '—' },
                    ].map(item => (
                      <div key={item.label}>
                        <p className="text-xs mb-0.5" style={{ color: 'var(--text-muted)' }}>{item.label}</p>
                        <p className="text-sm font-semibold" style={{ color: 'green' in item && item.green ? '#00c076' : 'var(--text-primary)' }}>
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div style={{ color: 'var(--text-muted)' }}>
                    {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </div>

                {isOpen && (
                  <div className="mt-4 pt-4 animate-fade-in" style={{ borderTop: '1px solid var(--border)' }}>
                    <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>{ipo.about}</p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                      {[
                        { label: 'Open Date', value: new Date(ipo.openDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) },
                        { label: 'Close Date', value: new Date(ipo.closeDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) },
                        { label: 'Listing Date', value: new Date(ipo.listingDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) },
                        { label: 'Lot Size', value: `${ipo.lotSize} shares` },
                      ].map(item => (
                        <div key={item.label}>
                          <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>{item.label}</p>
                          <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{item.value}</p>
                        </div>
                      ))}
                    </div>
                    <span className="text-xs font-bold px-3 py-1 rounded-full"
                      style={{ background: ipo.rating === 'Apply' || ipo.rating === 'Strong Buy' ? 'rgba(0,192,118,0.1)' : 'var(--surface-hover)', color: ipo.rating === 'Apply' || ipo.rating === 'Strong Buy' ? '#00c076' : 'var(--text-secondary)' }}>
                      Analyst: {ipo.rating}
                    </span>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}