'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from '@/lib/actions/auth'
import { useTransition } from 'react'

interface NavBarProps { displayName: string; isAdmin: boolean }
const WEEKS = Array.from({ length: 18 }, (_, i) => i + 1)

export function NavBar({ displayName, isAdmin }: NavBarProps) {
  const pathname = usePathname()
  const [isPending, startTransition] = useTransition()
  const currentWeek = pathname.match(/\/week\/(\d+)/)?.[1]
  const navLinks = [
    { href: '/leaderboard', label: 'Standings' },
    { href: '/history', label: 'History' },
    ...(isAdmin ? [{ href: '/admin', label: 'Admin' }] : []),
  ]
  return (
    <header className="sticky top-0 z-50 border-b border-navy-800 bg-navy-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
        <Link href="/" className="font-display text-xl font-bold text-white hover:text-gold-400 transition-colors">
          NFL <span className="text-gold-400">Picks</span>
        </Link>
        <nav className="hidden items-center gap-1 sm:flex">
          {navLinks.map(({ href, label }) => (
            <Link key={href} href={href}
              className={`btn-ghost text-sm ${pathname.startsWith(href) ? 'text-gold-400' : ''}`}>
              {label}
            </Link>
          ))}
          <div className="relative ml-2">
            <select
              className="appearance-none rounded-xl border border-navy-600 bg-navy-800 px-3 py-1.5 pr-7 text-sm text-white focus:border-gold-400 focus:outline-none cursor-pointer"
              value={currentWeek ?? ''}
              onChange={e => { if (e.target.value) window.location.href = `/week/${e.target.value}` }}>
              <option value="" disabled>Week</option>
              {WEEKS.map(w => <option key={w} value={w}>Week {w}</option>)}
            </select>
            <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-navy-400 text-xs">▾</span>
          </div>
        </nav>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-navy-400 sm:block">{displayName}</span>
          <button onClick={() => startTransition(() => signOut())} disabled={isPending} className="btn-ghost text-sm">
            {isPending ? '…' : 'Sign out'}
          </button>
        </div>
      </div>
    </header>
  )
}
