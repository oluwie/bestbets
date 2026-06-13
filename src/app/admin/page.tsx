import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
export const metadata: Metadata = { title: 'Admin' }
export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')
  const adminResult = await supabase.from('profiles').select('is_admin').eq('id', user.id).single()
  const profile = adminResult.data as { is_admin: boolean } | null
  if (!profile?.is_admin) redirect('/')
  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-bold text-white">Admin <span className="text-gold-400">Panel</span></h1>
      <div className="grid gap-3 sm:grid-cols-2">
        <Link href="/admin/scores" className="card p-6 hover:border-gold-400/50 transition-colors">
          <h2 className="font-display text-lg font-semibold text-white">Enter Scores</h2>
          <p className="mt-1 text-sm text-navy-400">Record final scores and grade picks for the current week.</p>
        </Link>
        <Link href="/admin/survivor" className="card p-6 hover:border-gold-400/50 transition-colors">
          <h2 className="font-display text-lg font-semibold text-white">Survivor Access</h2>
          <p className="mt-1 text-sm text-navy-400">Choose which users can participate in Survivor.</p>
        </Link>
      </div>
    </div>
  )
}
