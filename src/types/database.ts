export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]
export type PickType = 'favorite' | 'underdog' | 'over' | 'under'
export type SurvivorResult = 'pending' | 'win' | 'loss' | 'push'

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row:    { id: string; display_name: string | null; is_admin: boolean; survivor_enabled: boolean; created_at: string; updated_at: string }
        Insert: { id: string; display_name?: string | null; is_admin?: boolean; survivor_enabled?: boolean; created_at?: string; updated_at?: string }
        Update: { display_name?: string | null; is_admin?: boolean; survivor_enabled?: boolean; updated_at?: string }
        Relationships: []
      }
      games: {
        Row: {
          id: string; week: number; season: number
          home_team: string; away_team: string
          spread: number; total: number; kickoff_at: string
          home_score: number | null; away_score: number | null
          created_at: string; updated_at: string
        }
        Insert: { id?: string; week: number; season: number; home_team: string; away_team: string; spread: number; total: number; kickoff_at: string; home_score?: number | null; away_score?: number | null }
        Update: { home_team?: string; away_team?: string; spread?: number; total?: number; kickoff_at?: string; home_score?: number | null; away_score?: number | null; updated_at?: string }
        Relationships: []
      }
      picks: {
        Row: {
          id: string; user_id: string; game_id: string
          week: number; season: number
          pick_type: PickType; is_locked: boolean; is_correct: boolean | null
          created_at: string; updated_at: string
        }
        Insert: { id?: string; user_id: string; game_id: string; week: number; season: number; pick_type: PickType; is_locked?: boolean; is_correct?: boolean | null }
        Update: { game_id?: string; pick_type?: PickType; is_locked?: boolean; is_correct?: boolean | null; updated_at?: string }
        Relationships: [
          { foreignKeyName: 'picks_user_id_fkey'; columns: ['user_id']; referencedRelation: 'profiles'; referencedColumns: ['id'] },
          { foreignKeyName: 'picks_game_id_fkey'; columns: ['game_id']; referencedRelation: 'games'; referencedColumns: ['id'] },
        ]
      }
      survivor_picks: {
        Row: {
          id: string; user_id: string; game_id: string
          week: number; season: number; team: string
          result: SurvivorResult; is_locked: boolean
          created_at: string; updated_at: string
        }
        Insert: { id?: string; user_id: string; game_id: string; week: number; season: number; team: string; result?: SurvivorResult; is_locked?: boolean }
        Update: { game_id?: string; team?: string; result?: SurvivorResult; is_locked?: boolean; updated_at?: string }
        Relationships: [
          { foreignKeyName: 'survivor_picks_user_id_fkey'; columns: ['user_id']; referencedRelation: 'profiles'; referencedColumns: ['id'] },
          { foreignKeyName: 'survivor_picks_game_id_fkey'; columns: ['game_id']; referencedRelation: 'games'; referencedColumns: ['id'] },
        ]
      }
    }
    Views: {
      leaderboard: {
        Row: { user_id: string; display_name: string | null; total_picks: number; correct_picks: number; week: number; season: number }
        Relationships: []
      }
      season_leaderboard: {
        Row: { user_id: string; display_name: string | null; total_picks: number; correct_picks: number; season: number | null }
        Relationships: []
      }
      survivor_status: {
        Row: { user_id: string; display_name: string | null; season: number; is_eliminated: boolean; eliminated_week: number | null; picks_made: number; last_graded_week: number | null }
        Relationships: []
      }
    }
    Functions: {
      score_picks_for_game: { Args: { p_game_id: string }; Returns: void }
      score_survivor_picks_for_game: { Args: { p_game_id: string }; Returns: void }
    }
    Enums: { pick_type: PickType }
    CompositeTypes: Record<string, never>
  }
}

export type Profile              = Database['public']['Tables']['profiles']['Row']
export type Game                 = Database['public']['Tables']['games']['Row']
export type Pick                 = Database['public']['Tables']['picks']['Row']
export type SurvivorPick          = Database['public']['Tables']['survivor_picks']['Row']
export type LeaderboardRow       = Database['public']['Views']['leaderboard']['Row']
export type SeasonLeaderboardRow = Database['public']['Views']['season_leaderboard']['Row']
export type SurvivorStatusRow    = Database['public']['Views']['survivor_status']['Row']

export const PICK_TYPE_META: Record<PickType, {
  label: string; shortLabel: string; description: string; colorClass: string; bgClass: string; activeBgClass: string
}> = {
  favorite: {
    label: 'Winner',   shortLabel: 'WIN',
    description:    'Pick the favored team to win',
    colorClass:     'text-blue-400',
    bgClass:        'bg-blue-500/10 border-blue-500/30',
    activeBgClass:  'bg-blue-500/30 border-blue-500',
  },
  underdog: {
    label: 'Loser',    shortLabel: 'LOSE',
    description:    'Pick the underdog to pull off the upset',
    colorClass:     'text-purple-400',
    bgClass:        'bg-purple-500/10 border-purple-500/30',
    activeBgClass:  'bg-purple-500/30 border-purple-500',
  },
  over: {
    label: 'Over',     shortLabel: 'OVR',
    description:    'Pick the combined score to go OVER the total',
    colorClass:     'text-emerald-400',
    bgClass:        'bg-emerald-500/10 border-emerald-500/30',
    activeBgClass:  'bg-emerald-500/30 border-emerald-500',
  },
  under: {
    label: 'Under',    shortLabel: 'UND',
    description:    'Pick the combined score to go UNDER the total',
    colorClass:     'text-rose-400',
    bgClass:        'bg-rose-500/10 border-rose-500/30',
    activeBgClass:  'bg-rose-500/30 border-rose-500',
  },
}
