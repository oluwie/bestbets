import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { getCurrentSeason } from '@/lib/utils'
import { computeSurvivorStatus } from '@/lib/survivor'
import PicksGrid from '@/components/picks/PicksGrid'
import type { Game, Pick, SurvivorPick } from '@/types/database'

interface Props { params: Promise<{ week: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { week } = await params
  return { title: `Week ${week}` }
}

export default async function WeekPage({ params }: Props) {
  const { week: weekStr } = await params
  const weekNum = parseInt(weekStr, 10)

  if (isNaN(weekNum) || weekNum < 1 || weekNum > 18) {
    return <div className="py-20 text-center text-navy-400">Invalid week number.</div>
  }

  const season = getCurrentSeason()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [gamesResult, picksResult, profileResult] = await Promise.all([
    supabase.from('games').select('*').eq('week', weekNum).eq('season', season).order('kickoff_at'),
    supabase.from('picks').select('*').eq('week', weekNum).eq('season', season).eq('user_id', user!.id),
    supabase.from('profiles').select('survivor_enabled').eq('id', user!.id).single(),
  ])
  const games = (gamesResult.data ?? []) as Game[]
  const picks  = (picksResult.data ?? []) as Pick[]
  const survivorEnabled = (profileResult.data as { survivor_enabled: boolean } | null)?.survivor_enabled ?? false

  const firstKickoff = games[0]?.kickoff_at
  const isLocked = firstKickoff ? new Date(firstKickoff) <= new Date() : false

  let survivorProps: { enabled: boolean; isEliminated: boolean; eliminatedWeek: number | null; currentPick: SurvivorPick | null; usedTeams: string[] } | undefined
  if (survivorEnabled) {
    const survivorPicksResult = await supabase
      .from('survivor_picks')
      .select('*')
      .eq('user_id', user!.id)
      .eq('season', season)
    const survivorPicks = (survivorPicksResult.data ?? []) as SurvivorPick[]
    const { isEliminated, eliminatedWeek, usedTeams } = computeSurvivorStatus(survivorPicks)
    const currentSurvivorPick = survivorPicks.find(p => p.week === weekNum) ?? null

    survivorProps = {
      enabled: true,
      isEliminated,
      eliminatedWeek,
      currentPick: currentSurvivorPick,
      usedTeams: [...usedTeams],
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-white">
          Week <span className="text-gold-400">{weekNum}</span>
        </h1>
        <p className="mt-1 text-sm text-navy-400">
          {isLocked
            ? 'Picks are locked — games are underway'
            : firstKickoff
              ? `Picks lock at first kickoff · ${new Date(firstKickoff).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}`
              : 'No games scheduled yet'}
        </p>
      </div>

      <PicksGrid
        games={games}
        picks={picks}
        week={weekNum}
        season={season}
        isLocked={isLocked}
        survivor={survivorProps}
      />
    </div>
  )
}
