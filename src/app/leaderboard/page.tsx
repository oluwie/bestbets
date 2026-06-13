import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { getCurrentSeason } from '@/lib/utils'
import type { SeasonLeaderboardRow } from '@/types/database'

export const metadata: Metadata = { title: 'Standings' }

export default async function LeaderboardPage() {
  const season = getCurrentSeason()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const leaderboardResult = await supabase
    .from('season_leaderboard')
    .select('*')
    .eq('season', season)
    .order('correct_picks', { ascending: false })
  const rows = leaderboardResult.data as SeasonLeaderboardRow[] | null

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-white">
          Season <span className="text-gold-400">Standings</span>
        </h1>
        <p className="mt-1 text-sm text-navy-400">{season} season · 1 point per correct pick</p>
      </div>

      {!rows || rows.length === 0 ? (
        <div className="card p-12 text-center text-navy-400">
          <p className="text-lg">No results yet — picks are still being scored.</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-navy-800 text-left">
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-navy-400 w-10">#</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-navy-400">Player</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-navy-400 text-right">Correct</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-navy-400 text-right">Total</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-navy-400 text-right">Pct</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => {
                const isMe = row.user_id === user?.id
                const pct = row.total_picks > 0
                  ? Math.round((Number(row.correct_picks) / Number(row.total_picks)) * 100)
                  : 0

                return (
                  <tr
                    key={row.user_id}
                    className={`border-b border-navy-800/50 last:border-0 transition-colors ${
                      isMe ? 'bg-gold-400/5' : 'hover:bg-navy-800/30'
                    }`}
                  >
                    <td className="px-4 py-3">
                      {i === 0 ? (
                        <span className="text-gold-400 font-bold">🏆</span>
                      ) : (
                        <span className="text-navy-500 font-mono">{i + 1}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`font-medium ${isMe ? 'text-gold-400' : 'text-white'}`}>
                        {row.display_name ?? 'Unknown'}
                      </span>
                      {isMe && <span className="ml-2 text-xs text-navy-500">(you)</span>}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-emerald-400">
                      {Number(row.correct_picks)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-navy-400">
                      {Number(row.total_picks)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-navy-400">
                      {pct}%
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
