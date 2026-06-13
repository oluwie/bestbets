import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { fetchNFLOdds } from '@/lib/odds'

/**
 * POST /api/games/sync
 *
 * Fetches current NFL games + odds from The Odds API and upserts them into
 * the games table. Existing rows are matched on (home_team, away_team, kickoff_at)
 * so re-running is safe and only updates the spread/total.
 *
 * Requires: authenticated admin user + THE_ODDS_API_KEY env var.
 */
export async function POST() {
  // Auth check — must be a signed-in admin
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const profileResult = await supabase
    .from('profiles')
    .select('is_admin')
    .eq('id', user.id)
    .single()
  const profile = profileResult.data as { is_admin: boolean } | null

  if (!profile?.is_admin) {
    return NextResponse.json({ error: 'Forbidden — admin only' }, { status: 403 })
  }

  // Fetch from The Odds API
  let syncResult
  try {
    syncResult = await fetchNFLOdds()
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 502 })
  }

  if (syncResult.games.length === 0) {
    return NextResponse.json({
      synced: 0,
      games: [],
      quota: {
        remaining: syncResult.requestsRemaining,
        used: syncResult.requestsUsed,
      },
    })
  }

  // Upsert into DB via service-role client (bypasses RLS)
  const admin = createAdminClient()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: upserted, error } = await (admin.from('games') as any).upsert(
    syncResult.games,
    { onConflict: 'home_team,away_team,kickoff_at', ignoreDuplicates: false },
  ).select('id, week, season, home_team, away_team, spread, total, kickoff_at')

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({
    synced: upserted?.length ?? 0,
    games: upserted,
    quota: {
      remaining: syncResult.requestsRemaining,
      used: syncResult.requestsUsed,
    },
  })
}

/**
 * GET /api/games/sync
 *
 * Preview: fetches from The Odds API without writing to the DB.
 * Useful for checking what games are available before committing.
 */
export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const profileResult = await supabase
    .from('profiles')
    .select('is_admin')
    .eq('id', user.id)
    .single()
  const profile = profileResult.data as { is_admin: boolean } | null

  if (!profile?.is_admin) {
    return NextResponse.json({ error: 'Forbidden — admin only' }, { status: 403 })
  }

  try {
    const syncResult = await fetchNFLOdds()
    return NextResponse.json({
      preview: true,
      count: syncResult.games.length,
      games: syncResult.games,
      quota: {
        remaining: syncResult.requestsRemaining,
        used: syncResult.requestsUsed,
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 502 })
  }
}
