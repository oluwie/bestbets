import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { getCurrentSeason } from '@/lib/utils'
import { computeSurvivorStatus } from '@/lib/survivor'
import SurvivorHistoryList, { type SurvivorPickWithGame } from '@/components/survivor/SurvivorHistoryList'
import type { Game, SurvivorPick } from '@/types/database'

export const metadata: Metadata = { title: 'Survivor History' }

export default async function SurvivorHistoryPage() {
  const season = getCurrentSeason()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const picksResult = await supabase
    .from('survivor_picks')
    .select('*, game:games(*)')
    .eq('user_id', user!.id)
    .eq('season', season)
    .order('week', { ascending: false })
  const picks = (picksResult.data ?? []) as SurvivorPickWithGame[]

  const { isEliminated, eliminatedWeek } = computeSurvivorStatus(picks as SurvivorPick[])

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-white">
          Survivor <span className="text-gold-400">History</span>
        </h1>
        <p className="mt-1 text-sm text-navy-400">{season} season</p>
      </div>

      <div className={`mb-4 rounded-2xl border px-4 py-3 text-center text-sm font-medium ${
        isEliminated
          ? 'border-rose-500/40 bg-rose-500/10 text-rose-400'
          : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
      }`}>
        {isEliminated ? `Eliminated — Week ${eliminatedWeek}` : 'Still alive'}
      </div>

      {picks.length === 0 ? (
        <div className="card p-12 text-center text-navy-400">
          <p className="text-lg">No picks yet this season.</p>
        </div>
      ) : (
        <SurvivorHistoryList picks={picks} />
      )}
    </div>
  )
}
