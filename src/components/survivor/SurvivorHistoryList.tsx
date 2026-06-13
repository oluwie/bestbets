import { SURVIVOR_RESULT_META } from '@/types/survivor'
import type { Game, SurvivorPick } from '@/types/database'

export type SurvivorPickWithGame = SurvivorPick & { game: Game }

interface Props {
  picks: SurvivorPickWithGame[]
}

export default function SurvivorHistoryList({ picks }: Props) {
  return (
    <div className="card divide-y divide-navy-800/50">
      {picks.map(pick => {
        const meta = SURVIVOR_RESULT_META[pick.result]
        const game = pick.game
        const opponent = pick.team === game.home_team ? game.away_team : game.home_team

        return (
          <div key={pick.id} className="flex items-center gap-3 px-4 py-3">
            <span className="w-16 shrink-0 text-sm font-semibold text-white">Week {pick.week}</span>
            <div className="flex-1 min-w-0">
              <div className="truncate text-sm font-medium text-white">{pick.team}</div>
              <div className="text-xs text-navy-500 truncate">
                vs {opponent}
                {game.home_score !== null && game.away_score !== null && (
                  <span className="ml-2 font-mono">
                    · Final: {game.home_score}–{game.away_score}
                  </span>
                )}
              </div>
            </div>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${meta.bgClass} ${meta.colorClass}`}>
              {meta.label}
            </span>
          </div>
        )
      })}
    </div>
  )
}
