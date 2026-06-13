/** Season year = the September the season kicked off */
export function getCurrentSeason(): number {
  const now = new Date()
  const month = now.getMonth() // 0-indexed; 8 = September
  return month < 8 ? now.getFullYear() - 1 : now.getFullYear()
}

export function getCurrentNFLWeek(): number {
  const seasonStart = new Date('2025-09-04T00:00:00Z')
  const msPerWeek = 7 * 24 * 60 * 60 * 1000
  const week = Math.floor((Date.now() - seasonStart.getTime()) / msPerWeek) + 1
  return Math.max(1, Math.min(18, week))
}

/** Returns the favorite team name given a game's spread convention:
 *  positive spread = home team is the favorite */
export function getFavoriteTeam(homeTeam: string, awayTeam: string, spread: number): string {
  return spread >= 0 ? homeTeam : awayTeam
}

export function getUnderdogTeam(homeTeam: string, awayTeam: string, spread: number): string {
  return spread >= 0 ? awayTeam : homeTeam
}

export function formatKickoff(kickoffAt: string): string {
  return new Date(kickoffAt).toLocaleString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
    hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
  })
}
