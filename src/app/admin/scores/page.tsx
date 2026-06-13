import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getCurrentSeason, getCurrentNFLWeek } from '@/lib/utils'
import ScoreEntryForm from '@/components/admin/ScoreEntryForm'
import type { Game } from '@/types/database'

export const metadata: Metadata = { title: 'Admin · Scores' }

export default async function AdminScoresPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const adminResult = await supabase.from('profiles').select('is_admin').eq('id', user.id).single()
  const profile = adminResult.data as { is_admin: boolean } | null
  if (!profile?.is_admin) redirect('/')

  const season = getCurrentSeason()
  const week = getCurrentNFLWeek()

  const gamesResult = await supabase
    .from('games')
    .select('*')
    .eq('week', week)
    .eq('season', season)
    .order('kickoff_at')
  const games = (gamesResult.data ?? []) as Game[]

  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-bold text-white">
        Enter Scores <span className="text-gold-400">· Week {week}</span>
      </h1>
      {games.length === 0 ? (
        <div className="card p-12 text-center text-navy-400">
          <p className="text-lg">No games scheduled for this week yet.</p>
        </div>
      ) : (
        <ScoreEntryForm games={games} />
      )}
    </div>
  )
}
