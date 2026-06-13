'use client'

import { useState, useTransition } from 'react'
import { setGameScoreAndGrade } from '@/lib/actions/admin-scores'
import type { Game } from '@/types/database'

interface Props {
  games: Game[]
}

export default function ScoreEntryForm({ games }: Props) {
  const [scores, setScores] = useState<Record<string, { home: string; away: string }>>(() =>
    Object.fromEntries(games.map(g => [g.id, {
      home: g.home_score?.toString() ?? '',
      away: g.away_score?.toString() ?? '',
    }]))
  )
  const [isPending, startTransition] = useTransition()
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saved, setSaved] = useState<Set<string>>(new Set())

  function handleSave(gameId: string) {
    const { home, away } = scores[gameId] ?? { home: '', away: '' }
    const homeScore = parseInt(home, 10)
    const awayScore = parseInt(away, 10)
    if (isNaN(homeScore) || isNaN(awayScore)) {
      setErrors(prev => ({ ...prev, [gameId]: 'Enter both scores' }))
      return
    }
    setErrors(prev => ({ ...prev, [gameId]: '' }))
    startTransition(async () => {
      const result = await setGameScoreAndGrade(gameId, homeScore, awayScore)
      if (result.error) {
        setErrors(prev => ({ ...prev, [gameId]: result.error! }))
      } else {
        setSaved(prev => new Set(prev).add(gameId))
      }
    })
  }

  return (
    <div className="space-y-3">
      {games.map(game => (
        <div key={game.id} className="card flex items-center gap-3 px-4 py-3">
          <div className="flex-1 min-w-0">
            <div className="truncate text-sm font-medium text-white">
              {game.away_team} @ {game.home_team}
            </div>
          </div>
          <input
            type="number"
            value={scores[game.id]?.away ?? ''}
            onChange={e => setScores(prev => ({ ...prev, [game.id]: { ...prev[game.id], away: e.target.value } }))}
            placeholder="Away"
            className="w-16 rounded-lg border border-navy-700 bg-navy-900 px-2 py-1 text-center text-sm text-white focus:border-gold-400 focus:outline-none"
          />
          <span className="text-navy-500">–</span>
          <input
            type="number"
            value={scores[game.id]?.home ?? ''}
            onChange={e => setScores(prev => ({ ...prev, [game.id]: { ...prev[game.id], home: e.target.value } }))}
            placeholder="Home"
            className="w-16 rounded-lg border border-navy-700 bg-navy-900 px-2 py-1 text-center text-sm text-white focus:border-gold-400 focus:outline-none"
          />
          <button
            onClick={() => handleSave(game.id)}
            disabled={isPending}
            className="rounded-xl bg-gold-400 px-4 py-1.5 text-xs font-bold text-navy-950 hover:bg-gold-300 transition-colors disabled:opacity-40"
          >
            {saved.has(game.id) ? 'Saved ✓' : 'Save & Grade'}
          </button>
          {errors[game.id] && (
            <span className="text-xs text-rose-400">{errors[game.id]}</span>
          )}
        </div>
      ))}
    </div>
  )
}
