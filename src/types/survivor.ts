import type { SurvivorResult } from '@/types/database'

export const SURVIVOR_RESULT_META: Record<SurvivorResult, {
  label: string; colorClass: string; bgClass: string
}> = {
  pending: {
    label:      'Pending',
    colorClass: 'text-navy-400',
    bgClass:    'bg-navy-800',
  },
  win: {
    label:      'Survived',
    colorClass: 'text-emerald-400',
    bgClass:    'bg-emerald-500/20',
  },
  loss: {
    label:      'Eliminated',
    colorClass: 'text-rose-400',
    bgClass:    'bg-rose-500/20',
  },
  push: {
    label:      'Push',
    colorClass: 'text-gold-400',
    bgClass:    'bg-gold-400/20',
  },
}
