const ODDS_API_BASE = 'https://api.the-odds-api.com/v4'

// NFL regular-season start dates (first Thursday of September)
const SEASON_STARTS: { season: number; start: Date }[] = [
  { season: 2024, start: new Date('2024-09-05T00:00:00Z') },
  { season: 2025, start: new Date('2025-09-04T00:00:00Z') },
  { season: 2026, start: new Date('2026-09-03T00:00:00Z') },
]

const MS_PER_WEEK = 7 * 24 * 60 * 60 * 1000

// ── Types for The Odds API response ────────────────────────────────────────

interface OddsOutcome {
  name: string
  price: number
  point?: number
}

interface OddsMarket {
  key: 'spreads' | 'totals' | string
  last_update: string
  outcomes: OddsOutcome[]
}

interface OddsBookmaker {
  key: string
  title: string
  last_update: string
  markets: OddsMarket[]
}

interface OddsApiGame {
  id: string
  sport_key: string
  sport_title: string
  commence_time: string
  home_team: string
  away_team: string
  bookmakers: OddsBookmaker[]
}

// ── Transformed shape ready for our DB ─────────────────────────────────────

export interface NflGame {
  week: number
  season: number
  home_team: string
  away_team: string
  /** Positive = home team is the favourite (home gives points) */
  spread: number
  total: number
  kickoff_at: string
}

export interface SyncResult {
  games: NflGame[]
  /** Remaining API quota from response headers */
  requestsRemaining: number | null
  requestsUsed: number | null
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function getSeasonAndWeek(commenceTime: string): { season: number; week: number } | null {
  const gameDate = new Date(commenceTime)

  for (let i = SEASON_STARTS.length - 1; i >= 0; i--) {
    const { season, start } = SEASON_STARTS[i]
    const msFromStart = gameDate.getTime() - start.getTime()
    if (msFromStart >= 0) {
      const week = Math.floor(msFromStart / MS_PER_WEEK) + 1
      if (week >= 1 && week <= 18) return { season, week }
      // Outside 18-week window — try next earlier season
    }
  }
  return null
}

/**
 * Averages a numeric field across all bookmakers that have the given market.
 * Returns null if no bookmaker carries that market.
 */
function avgAcrossBookmakers(
  bookmakers: OddsBookmaker[],
  marketKey: 'spreads' | 'totals',
  pick: (outcomes: OddsOutcome[]) => number | undefined,
): number | null {
  const values: number[] = []

  for (const bm of bookmakers) {
    const market = bm.markets.find(m => m.key === marketKey)
    if (!market) continue
    const val = pick(market.outcomes)
    if (val !== undefined) values.push(val)
  }

  if (values.length === 0) return null
  const avg = values.reduce((a, b) => a + b, 0) / values.length
  // Round to nearest 0.5
  return Math.round(avg * 2) / 2
}

function transformGame(raw: OddsApiGame): NflGame | null {
  const seqw = getSeasonAndWeek(raw.commence_time)
  if (!seqw) return null  // pre/post-season game, skip

  // Spread: average the home team's point across bookmakers
  const spread = avgAcrossBookmakers(raw.bookmakers, 'spreads', outcomes => {
    const homeOutcome = outcomes.find(o => o.name === raw.home_team)
    return homeOutcome?.point !== undefined ? -homeOutcome.point : undefined
    // Odds API gives negative point for the favoured team; we negate so that
    // positive spread = home team is the favourite (our convention).
  })

  // Total: average the Over line across bookmakers
  const total = avgAcrossBookmakers(raw.bookmakers, 'totals', outcomes => {
    const overOutcome = outcomes.find(o => o.name === 'Over')
    return overOutcome?.point
  })

  if (spread === null || total === null) return null  // missing odds, skip

  return {
    ...seqw,
    home_team: raw.home_team,
    away_team: raw.away_team,
    spread,
    total,
    kickoff_at: raw.commence_time,
  }
}

// ── Public API ───────────────────────────────────────────────────────────────

/**
 * Fetches current NFL odds from The Odds API.
 * Requires THE_ODDS_API_KEY env var.
 */
export async function fetchNFLOdds(): Promise<SyncResult> {
  const apiKey = process.env.THE_ODDS_API_KEY
  if (!apiKey) throw new Error('THE_ODDS_API_KEY is not set')

  const url = new URL(`${ODDS_API_BASE}/sports/americanfootball_nfl/odds`)
  url.searchParams.set('apiKey', apiKey)
  url.searchParams.set('regions', 'us')
  url.searchParams.set('markets', 'spreads,totals')
  url.searchParams.set('oddsFormat', 'american')

  const res = await fetch(url.toString(), { next: { revalidate: 0 } })

  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Odds API error ${res.status}: ${body}`)
  }

  const raw: OddsApiGame[] = await res.json()

  const games = raw
    .map(transformGame)
    .filter((g): g is NflGame => g !== null)

  return {
    games,
    requestsRemaining: Number(res.headers.get('x-requests-remaining')) || null,
    requestsUsed:      Number(res.headers.get('x-requests-used'))      || null,
  }
}
