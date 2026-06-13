'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { PickType } from '@/types/database'

export async function upsertPick(
  gameId: string,
  pickType: PickType,
  week: number,
  season: number,
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  // Verify picks aren't locked (first kickoff of the week hasn't passed)
  const firstGameResult = await supabase
    .from('games')
    .select('kickoff_at')
    .eq('week', week)
    .eq('season', season)
    .order('kickoff_at', { ascending: true })
    .limit(1)
    .single()
  const firstGame = firstGameResult.data as { kickoff_at: string } | null

  if (firstGame && new Date(firstGame.kickoff_at) <= new Date()) {
    return { error: 'Picks are locked for this week' }
  }

  // Validate the game actually belongs to this week/season
  const { data: game } = await supabase
    .from('games')
    .select('id')
    .eq('id', gameId)
    .eq('week', week)
    .eq('season', season)
    .single()

  if (!game) return { error: 'Invalid game for this week' }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('picks') as any)
    .upsert(
      { user_id: user.id, game_id: gameId, pick_type: pickType, week, season },
      { onConflict: 'user_id,week,season,pick_type' },
    )

  if (error) return { error: error.message }

  revalidatePath(`/week/${week}`)
  return { success: true }
}

export async function submitPicks(
  selections: { gameId: string; pickType: PickType }[],
  week: number,
  season: number,
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  if (selections.length !== 4) return { error: 'Must have exactly 4 picks' }

  const firstGameResult = await supabase
    .from('games')
    .select('kickoff_at')
    .eq('week', week)
    .eq('season', season)
    .order('kickoff_at', { ascending: true })
    .limit(1)
    .single()
  const firstGame = firstGameResult.data as { kickoff_at: string } | null

  if (firstGame && new Date(firstGame.kickoff_at) <= new Date()) {
    return { error: 'Picks are locked for this week' }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('picks') as any).upsert(
    selections.map(s => ({
      user_id: user.id,
      game_id: s.gameId,
      pick_type: s.pickType,
      week,
      season,
    })),
    { onConflict: 'user_id,week,season,pick_type' },
  )

  if (error) return { error: error.message }

  revalidatePath(`/week/${week}`)
  return { success: true }
}

export async function withdrawPicks(week: number, season: number) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const firstGameResult = await supabase
    .from('games')
    .select('kickoff_at')
    .eq('week', week)
    .eq('season', season)
    .order('kickoff_at', { ascending: true })
    .limit(1)
    .single()
  const firstGame = firstGameResult.data as { kickoff_at: string } | null

  if (firstGame && new Date(firstGame.kickoff_at) <= new Date()) {
    return { error: 'Picks are locked for this week' }
  }

  const { error } = await supabase
    .from('picks')
    .delete()
    .eq('user_id', user.id)
    .eq('week', week)
    .eq('season', season)

  if (error) return { error: error.message }

  revalidatePath(`/week/${week}`)
  return { success: true }
}

export async function removePick(pickId: string, week: number) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase
    .from('picks')
    .delete()
    .eq('id', pickId)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath(`/week/${week}`)
  return { success: true }
}
