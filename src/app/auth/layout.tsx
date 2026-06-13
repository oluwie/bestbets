import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'Sign In' }
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="bg-field min-h-screen flex items-center justify-center p-4">
      <div className="pointer-events-none fixed inset-0 opacity-30"
        style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 40%, rgba(251,191,36,0.15) 0%, transparent 70%)' }}
      />
      <div className="relative w-full max-w-md animate-slide-up">
        <div className="mb-8 text-center">
          <span className="font-display text-4xl font-bold tracking-tight text-white">
            NFL <span className="text-gold-400">Picks</span>
          </span>
          <p className="mt-1 text-sm text-navy-400">Weekly picks game for friends</p>
        </div>
        {children}
      </div>
    </main>
  )
}
