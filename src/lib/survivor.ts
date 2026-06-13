import type { SurvivorPick } from '@/types/database'

export interface SurvivorStatus {
  isEliminated: boolean
  eliminatedWeek: number | null
  usedTeams: Set<string>
}

export function computeSurvivorStatus(picks: SurvivorPick[]): SurvivorStatus {
  const losingPick = picks.find(p => p.result === 'loss')
  return {
    isEliminated: !!losingPick,
    eliminatedWeek: losingPick?.week ?? null,
    usedTeams: new Set(picks.map(p => p.team)),
  }
}
