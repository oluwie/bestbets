'use client'

import { useState, useTransition } from 'react'
import type { Game, Pick, PickType, SurvivorPick } from '@/types/database'
import { PICK_TYPE_META } from '@/types/database'
import { submitPicks, withdrawPicks } from '@/lib/actions/picks'
import { pickSurvivorTeam } from '@/lib/actions/survivor'
import { getFavoriteTeam, getUnderdogTeam, formatKickoff } from '@/lib/utils'

interface SurvivorProps {
  enabled: boolean
  isEliminated: boolean
  eliminatedWeek: number | null
  currentPick: SurvivorPick | null
  usedTeams: string[]
}

interface Props {
  games: Game[]
  picks: Pick[]   // existing submitted picks from DB
  week: number
  season: number
  isLocked: boolean
  survivor?: SurvivorProps
}

const PICK_TYPES: PickType[] = ['favorite', 'underdog', 'over', 'under']

type DraftPicks = Partial<Record<PickType, string>>  // pickType → gameId

function slotLabel(type: PickType, gameId: string | undefined, games: Game[]): string {
  if (!gameId) return 'Not selected'
  const game = games.find(g => g.id === gameId)
  if (!game) return 'Not selected'
  if (type === 'favorite') return getFavoriteTeam(game.home_team, game.away_team, game.spread)
  if (type === 'underdog') return getUnderdogTeam(game.home_team, game.away_team, game.spread)
  return `${game.home_team} vs ${game.away_team}`
}

export default function PicksGrid({ games, picks, week, season, isLocked, survivor }: Props) {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const [survivorPending, startSurvivorTransition] = useTransition()
  const [survivorError, setSurvivorError] = useState<string | null>(null)

  const survivorPickGame = survivor?.currentPick
    ? games.find(g => g.id === survivor.currentPick!.game_id)
    : undefined
  const survivorLocked = survivorPickGame ? new Date(survivorPickGame.kickoff_at) <= new Date() : false
  const survivorUsedTeams = new Set(survivor?.usedTeams ?? [])

  function handleSurvivorPick(gameId: string, team: string) {
    setSurvivorError(null)
    startSurvivorTransition(async () => {
      const result = await pickSurvivorTeam(gameId, team, week, season)
      if (result.error) setSurvivorError(result.error)
    })
  }

  // "submitted" = the user has picks saved in the DB for this week
  const isSubmitted = picks.length === 4

  // Draft selections (not yet submitted). Pre-fill from existing DB picks if already submitted.
  const [draft, setDraft] = useState<DraftPicks>(() =>
    isSubmitted
      ? Object.fromEntries(picks.map(p => [p.pick_type, p.game_id]))
      : {}
  )

  // Whether we're in edit mode (submitted but editing)
  const [isEditing, setIsEditing] = useState(false)

  const showingDraft = !isSubmitted || isEditing
  const currentSelections = showingDraft ? draft : Object.fromEntries(picks.map(p => [p.pick_type, p.game_id]))

  const draftComplete = PICK_TYPES.every(t => currentSelections[t])

  function togglePick(gameId: string, type: PickType) {
    if (!showingDraft) return
    setError(null)
    setDraft(prev => {
      if (prev[type] === gameId) {
        const next = { ...prev }
        delete next[type]
        return next
      }
      return { ...prev, [type]: gameId }
    })
  }

  function handleSubmit() {
    const selections = PICK_TYPES.map(t => ({ gameId: currentSelections[t]!, pickType: t }))
    startTransition(async () => {
      const result = await submitPicks(selections, week, season)
      if (result.error) {
        setError(result.error)
      } else {
        setIsEditing(false)
      }
    })
  }

  function handleEditStart() {
    setDraft(Object.fromEntries(picks.map(p => [p.pick_type, p.game_id])))
    setIsEditing(true)
    setError(null)
  }

  function handleWithdraw() {
    startTransition(async () => {
      const result = await withdrawPicks(week, season)
      if (result.error) {
        setError(result.error)
      } else {
        setDraft({})
        setIsEditing(false)
      }
    })
  }

  if (games.length === 0) {
    return (
      <div className="card p-12 text-center text-navy-400">
        <p className="text-lg">No games scheduled for this week yet.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* ── Pick Slots Summary ── */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {survivor?.enabled && (
          <div
            className={`rounded-2xl border p-4 transition-colors ${
              survivor.isEliminated
                ? 'border-rose-500/40 bg-rose-500/10'
                : survivor.currentPick
                  ? 'border-gold-400/40 bg-gold-400/10'
                  : 'border-navy-700 bg-navy-900/50'
            }`}
          >
            <div className={`mb-1 text-xs font-semibold uppercase tracking-widest ${survivor.isEliminated ? 'text-rose-400' : 'text-gold-400'}`}>
              Survivor
            </div>
            <div className="flex items-start justify-between gap-1">
              <span className={`text-sm font-medium leading-snug ${survivor.currentPick || survivor.isEliminated ? 'text-white' : 'text-navy-500'}`}>
                {survivor.isEliminated
                  ? `Eliminated — Week ${survivor.eliminatedWeek}`
                  : survivor.currentPick
                    ? survivor.currentPick.team
                    : 'Not selected'}
              </span>
            </div>
          </div>
        )}
        {PICK_TYPES.map(type => {
          const meta = PICK_TYPE_META[type]
          const gameId = currentSelections[type]
          const dbPick = picks.find(p => p.pick_type === type)

          let resultIcon = ''
          if (dbPick?.is_correct === true)  resultIcon = '✓'
          if (dbPick?.is_correct === false) resultIcon = '✗'

          return (
            <div
              key={type}
              className={`rounded-2xl border p-4 transition-colors ${
                gameId ? meta.activeBgClass : 'border-navy-700 bg-navy-900/50'
              }`}
            >
              <div className={`mb-1 text-xs font-semibold uppercase tracking-widest ${meta.colorClass}`}>
                {meta.label}
              </div>
              <div className="flex items-start justify-between gap-1">
                <span className={`text-sm font-medium leading-snug ${gameId ? 'text-white' : 'text-navy-500'}`}>
                  {slotLabel(type, gameId, games)}
                </span>
                {resultIcon && (
                  <span className={`shrink-0 text-base font-bold ${dbPick?.is_correct ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {resultIcon}
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* ── Status / Action Bar ── */}
      {!isLocked && (
        <div className="flex items-center justify-between gap-3">
          <div className="text-sm text-navy-400">
            {isSubmitted && !isEditing
              ? 'Picks submitted — you can edit until kickoff.'
              : `${PICK_TYPES.filter(t => currentSelections[t]).length} / 4 picks selected`}
          </div>

          <div className="flex items-center gap-2">
            {isSubmitted && !isEditing ? (
              <button
                onClick={handleEditStart}
                disabled={isPending}
                className="rounded-xl border border-navy-600 bg-navy-800 px-4 py-2 text-sm font-medium text-white hover:border-navy-500 transition-colors disabled:opacity-50"
              >
                Edit Picks
              </button>
            ) : isEditing ? (
              <>
                <button
                  onClick={() => { setIsEditing(false); setDraft(Object.fromEntries(picks.map(p => [p.pick_type, p.game_id]))) }}
                  disabled={isPending}
                  className="rounded-xl border border-navy-600 bg-navy-800 px-4 py-2 text-sm font-medium text-navy-300 hover:border-navy-500 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!draftComplete || isPending}
                  className="rounded-xl bg-gold-400 px-5 py-2 text-sm font-bold text-navy-950 hover:bg-gold-300 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {isPending ? 'Saving…' : 'Save Changes'}
                </button>
              </>
            ) : (
              <>
                {isSubmitted && (
                  <button
                    onClick={handleWithdraw}
                    disabled={isPending}
                    className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/20 transition-colors disabled:opacity-50"
                  >
                    Clear
                  </button>
                )}
                <button
                  onClick={handleSubmit}
                  disabled={!draftComplete || isPending}
                  className="rounded-xl bg-gold-400 px-6 py-2 text-sm font-bold text-navy-950 hover:bg-gold-300 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {isPending ? 'Submitting…' : 'Submit Picks'}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-400">
          {error}
        </div>
      )}

      {survivorError && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-400">
          {survivorError}
        </div>
      )}

      {isSubmitted && !isEditing && !isLocked && (
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-center text-sm font-medium text-emerald-400">
          Picks submitted — good luck!
        </div>
      )}

      {isLocked && (
        <div className="rounded-2xl border border-gold-400/30 bg-gold-400/10 px-4 py-3 text-center text-sm font-medium text-gold-400">
          Picks are locked for this week
        </div>
      )}

      {/* ── Game Cards ── */}
      <div className={`space-y-3 transition-opacity ${isSubmitted && !isEditing ? 'opacity-60 pointer-events-none' : ''}`}>
        {games.map(game => {
          const favorite = getFavoriteTeam(game.home_team, game.away_team, game.spread)
          const underdog  = getUnderdogTeam(game.home_team, game.away_team, game.spread)
          const spreadAbs = Math.abs(game.spread)
          const hasScore  = game.home_score !== null && game.away_score !== null

          return (
            <div key={game.id} className="card overflow-hidden">
              {/* Teams row */}
              <div className="px-5 pt-4 pb-3">
                <div className="flex items-baseline justify-between">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">{game.home_team}</span>
                      {game.spread >= 0 && (
                        <span className="rounded-full bg-gold-400/20 px-1.5 py-0.5 text-xs font-medium text-gold-400">
                          -{spreadAbs}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-navy-300">{game.away_team}</span>
                      {game.spread < 0 && (
                        <span className="rounded-full bg-gold-400/20 px-1.5 py-0.5 text-xs font-medium text-gold-400">
                          -{spreadAbs}
                        </span>
                      )}
                    </div>
                  </div>

                  {hasScore ? (
                    <div className="text-right">
                      <div className="font-mono text-2xl font-bold text-white">
                        {game.home_score}–{game.away_score}
                      </div>
                      <div className="text-xs text-navy-400">Final</div>
                    </div>
                  ) : (
                    <div className="text-right text-sm text-navy-400">
                      <div>O/U {game.total}</div>
                      <div className="text-xs">{formatKickoff(game.kickoff_at)}</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Pick buttons */}
              <div className="flex border-t border-navy-800">
                {PICK_TYPES.map((type, i) => {
                  const meta     = PICK_TYPE_META[type]
                  const isActive = currentSelections[type] === game.id
                  const hasOther = !!currentSelections[type] && currentSelections[type] !== game.id

                  let label = ''
                  if (type === 'favorite') label = `Winner: ${favorite}`
                  else if (type === 'underdog') label = `Loser: ${underdog}`
                  else if (type === 'over')  label = `OVER ${game.total}`
                  else label = `UNDER ${game.total}`

                  return (
                    <button
                      key={type}
                      disabled={isLocked || isPending || (isSubmitted && !isEditing)}
                      onClick={() => togglePick(game.id, type)}
                      className={[
                        'flex-1 py-2.5 px-1 text-xs font-semibold transition-all',
                        i > 0 ? 'border-l border-navy-800' : '',
                        isActive
                          ? `${meta.colorClass} bg-white/5`
                          : hasOther
                            ? 'text-navy-600 hover:text-navy-400'
                            : `${meta.colorClass} opacity-70 hover:opacity-100 hover:bg-white/5`,
                        isLocked || (isSubmitted && !isEditing) ? 'cursor-default' : 'cursor-pointer',
                      ].join(' ')}
                    >
                      {isActive && <span className="mr-1">✓</span>}
                      <span className="hidden sm:inline">{label}</span>
                      <span className="sm:hidden">{meta.shortLabel}</span>
                    </button>
                  )
                })}
              </div>

              {/* Survivor pick row */}
              {survivor?.enabled && !survivor.isEliminated && (
                <div className="flex border-t border-navy-800">
                  {[game.away_team, game.home_team].map((team, i) => {
                    const isSelected = survivor.currentPick?.game_id === game.id && survivor.currentPick?.team === team
                    const isUsedElsewhere = survivorUsedTeams.has(team) && !isSelected
                    const kickedOff = new Date(game.kickoff_at) <= new Date()
                    const disabled = survivorPending || isUsedElsewhere || kickedOff || (survivorLocked && !isSelected)

                    return (
                      <button
                        key={team}
                        disabled={disabled}
                        onClick={() => handleSurvivorPick(game.id, team)}
                        className={[
                          'flex-1 py-2.5 px-1 text-xs font-semibold transition-all',
                          i > 0 ? 'border-l border-navy-800' : '',
                          isSelected
                            ? 'text-gold-400 bg-white/5'
                            : isUsedElsewhere || kickedOff || (survivorLocked && !isSelected)
                              ? 'text-navy-600'
                              : 'text-gold-400 opacity-70 hover:opacity-100 hover:bg-white/5',
                          disabled ? 'cursor-default' : 'cursor-pointer',
                        ].join(' ')}
                      >
                        {isSelected && <span className="mr-1">✓</span>}
                        <span className="hidden sm:inline">Survivor: {team}</span>
                        <span className="sm:hidden">SURV {team}</span>
                        {isUsedElsewhere && <span className="ml-1">(used)</span>}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
