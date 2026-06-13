'use client'

import { useState } from 'react'
import Link from 'next/link'
import { PICK_TYPE_META } from '@/types/database'
import type { PickType, Game, Pick } from '@/types/database'
import { getFavoriteTeam, getUnderdogTeam } from '@/lib/utils'

export type PickWithGame = Pick & { game: Game }

interface WeekGroup {
  week: number
  picks: PickWithGame[]
}

interface Props {
  weekGroups: WeekGroup[]
}

function pickTeamLabel(type: PickType, game: Game): string {
  if (type === 'favorite') return getFavoriteTeam(game.home_team, game.away_team, game.spread)
  if (type === 'underdog') return getUnderdogTeam(game.home_team, game.away_team, game.spread)
  return `${game.home_team} vs ${game.away_team}`
}

export default function WeekAccordion({ weekGroups }: Props) {
  const [openWeeks, setOpenWeeks] = useState<Set<number>>(new Set())

  function toggle(week: number) {
    setOpenWeeks(prev => {
      const next = new Set(prev)
      next.has(week) ? next.delete(week) : next.add(week)
      return next
    })
  }

  return (
    <div className="space-y-2">
      {weekGroups.map(({ week, picks: weekPicks }) => {
        const correct = weekPicks.filter(p => p.is_correct === true).length
        const scored  = weekPicks.filter(p => p.is_correct !== null).length
        const pending = weekPicks.length - scored
        const isOpen  = openWeeks.has(week)

        return (
          <div key={week} className="card overflow-hidden">
            {/* Accordion header — always visible */}
            <button
              onClick={() => toggle(week)}
              className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-white/[0.02] transition-colors"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`text-navy-400 text-xs transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`}
                >
                  ▶
                </span>
                <span className="font-display font-semibold text-white">Week {week}</span>
                <Link
                  href={`/week/${week}`}
                  onClick={e => e.stopPropagation()}
                  className="text-xs text-navy-500 hover:text-gold-400 transition-colors"
                >
                  view →
                </Link>
              </div>

              <div className="flex items-center gap-3 text-sm">
                {scored > 0 && (
                  <span className="font-mono font-semibold text-emerald-400">
                    {correct}/{scored} pts
                  </span>
                )}
                {pending > 0 && (
                  <span className="text-navy-500 text-xs">{pending} pending</span>
                )}
                {/* Mini result dots */}
                <div className="hidden sm:flex items-center gap-1">
                  {weekPicks.map(p => (
                    <span
                      key={p.id}
                      className={`h-2 w-2 rounded-full ${
                        p.is_correct === true  ? 'bg-emerald-400' :
                        p.is_correct === false ? 'bg-rose-400' :
                        'bg-navy-600'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </button>

            {/* Collapsible picks list */}
            {isOpen && (
              <div className="border-t border-navy-800 divide-y divide-navy-800/50">
                {weekPicks.map(pick => {
                  const meta = PICK_TYPE_META[pick.pick_type]
                  const game = pick.game

                  return (
                    <div key={pick.id} className="flex items-center gap-3 px-4 py-3">
                      <span className={`w-12 shrink-0 rounded-lg border px-1.5 py-1 text-center text-xs font-bold ${meta.bgClass} ${meta.colorClass}`}>
                        {meta.shortLabel}
                      </span>

                      <div className="flex-1 min-w-0">
                        <div className="truncate text-sm font-medium text-white">
                          {pickTeamLabel(pick.pick_type, game)}
                        </div>
                        <div className="text-xs text-navy-500 truncate">
                          {game.home_team} vs {game.away_team}
                          {game.home_score !== null && game.away_score !== null && (
                            <span className="ml-2 font-mono">
                              · Final: {game.home_score}–{game.away_score}
                            </span>
                          )}
                        </div>
                      </div>

                      {pick.is_correct === null ? (
                        <span className="shrink-0 rounded-full bg-navy-800 px-2 py-0.5 text-xs text-navy-400">
                          Pending
                        </span>
                      ) : pick.is_correct ? (
                        <span className="shrink-0 rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-semibold text-emerald-400">
                          ✓ +1
                        </span>
                      ) : (
                        <span className="shrink-0 rounded-full bg-rose-500/20 px-2 py-0.5 text-xs font-semibold text-rose-400">
                          ✗
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
