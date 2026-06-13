import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getCurrentSeason } from '@/lib/utils'
import WeekAccordion, { type PickWithGame } from '@/components/history/WeekAccordion'
import type { Game, Pick } from '@/types/database'

export const metadata: Metadata = { title: 'My History' }

export default async function HistoryPage() {
  const season = getCurrentSeason()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: rawPicks } = await supabase
    .from('picks')
    .select('*, game:games(*)')
    .eq('user_id', user!.id)
    .eq('season', season)
    .order('week', { ascending: false })

  const picks = (rawPicks ?? []) as (Pick & { game: Game })[]

  const byWeek = picks.reduce<Record<number, PickWithGame[]>>((acc, p) => {
    ;(acc[p.week] ??= []).push(p as PickWithGame)
    return acc
  }, {})

  const weekGroups = Object.keys(byWeek)
    .map(Number)
    .sort((a, b) => b - a)
    .map(week => ({ week, picks: byWeek[week] }))

  const totalCorrect = picks.filter(p => p.is_correct === true).length
  const totalScored  = picks.filter(p => p.is_correct !== null).length

  return (
    <div>
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">
            My <span className="text-gold-400">History</span>
          </h1>
          <p className="mt-1 text-sm text-navy-400">{season} season</p>
        </div>
        {totalScored > 0 && (
          <div className="text-right">
            <div className="font-mono text-2xl font-bold text-emerald-400">{totalCorrect}</div>
            <div className="text-xs text-navy-400">pts · {totalScored} scored</div>
          </div>
        )}
      </div>

      {weekGroups.length === 0 ? (
        <div className="card p-12 text-center text-navy-400">
          <p className="text-lg">No picks yet this season.</p>
          <p className="mt-2 text-sm">
            Head to{' '}
            <Link href="/" className="text-gold-400 hover:underline">
              this week&apos;s games
            </Link>{' '}
            to make your picks.
          </p>
        </div>
      ) : (
        <WeekAccordion weekGroups={weekGroups} />
      )}
    </div>
  )
}
