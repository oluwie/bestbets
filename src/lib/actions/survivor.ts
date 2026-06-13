'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { computeSurvivorStatus } from '@/lib/survivor'
import type { SurvivorPick, Game } from '@/types/database'

export async function pickSurvivorTeam(
  gameId: string,
  team: string,
  week: number,
  season: number,
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const profileResult = await supabase.from('profiles').select('survivor_enabled').eq('id', user.id).single()
  const profile = profileResult.data as { survivor_enabled: boolean } | null
  if (!profile?.survivor_enabled) return { error: 'Survivor is not enabled for your account' }

  const picksResult = await supabase
    .from('survivor_picks')
    .select('*, game:games(*)')
    .eq('user_id', user.id)
    .eq('season', season)
  const picks = (picksResult.data ?? []) as (SurvivorPick & { game: Game })[]

  const { isEliminated, usedTeams } = computeSurvivorStatus(picks)
  if (isEliminated) return { error: 'You have been eliminated from Survivor' }

  const existingPick = picks.find(p => p.week === week)

  if (usedTeams.has(team) && existingPick?.team !== team) {
    return { error: 'You already picked that team this season' }
  }

  // Verify the target game and team selection
  const gameResult = await supabase
    .from('games')
    .select('*')
    .eq('id', gameId)
    .eq('week', week)
    .eq('season', season)
    .single()
  const game = gameResult.data as Game | null
  if (!game) return { error: 'Invalid game for this week' }
  if (team !== game.home_team && team !== game.away_team) return { error: 'Invalid team for this game' }
  if (new Date(game.kickoff_at) <= new Date()) return { error: 'That game has already kicked off' }

  // If switching games for this week, the existing pick's game must not have kicked off yet
  if (existingPick && existingPick.game_id !== gameId) {
    if (new Date(existingPick.game.kickoff_at) <= new Date()) {
      return { error: 'Your pick for this week is already locked' }
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('survivor_picks') as any).upsert(
    { user_id: user.id, game_id: gameId, week, season, team, result: 'pending', is_locked: false },
    { onConflict: 'user_id,week,season' },
  )

  if (error) {
    if (error.code === '23505') return { error: 'You already picked that team this season' }
    return { error: error.message }
  }

  revalidatePath('/survivor')
  revalidatePath('/survivor/history')
  return { success: true }
}
