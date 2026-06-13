'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import type { Game } from '@/types/database'

export async function setGameScoreAndGrade(gameId: string, homeScore: number, awayScore: number) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const profileResult = await supabase.from('profiles').select('is_admin').eq('id', user.id).single()
  const profile = profileResult.data as { is_admin: boolean } | null
  if (!profile?.is_admin) return { error: 'Forbidden — admin only' }

  const admin = createAdminClient()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const updateResult = await (admin.from('games') as any)
    .update({ home_score: homeScore, away_score: awayScore })
    .eq('id', gameId)
    .select()
    .single()

  if (updateResult.error) return { error: updateResult.error.message }
  const game = updateResult.data as Game

  const [pickGrade, survivorGrade] = await Promise.all([
    admin.rpc('score_picks_for_game', { p_game_id: gameId }),
    admin.rpc('score_survivor_picks_for_game', { p_game_id: gameId }),
  ])

  if (pickGrade.error) return { error: pickGrade.error.message }
  if (survivorGrade.error) return { error: survivorGrade.error.message }

  revalidatePath('/admin/scores')
  revalidatePath(`/week/${game.week}`)
  revalidatePath('/history')
  revalidatePath('/survivor')
  revalidatePath('/survivor/history')
  revalidatePath('/leaderboard')

  return { success: true }
}
