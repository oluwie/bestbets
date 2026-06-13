'use client'

import { useState, useTransition } from 'react'
import { setSurvivorEnabled } from '@/lib/actions/admin'

interface UserRow {
  id: string
  display_name: string | null
  survivor_enabled: boolean
}

interface Props {
  users: UserRow[]
}

export default function SurvivorAdminTable({ users }: Props) {
  const [rows, setRows] = useState(users)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function toggle(userId: string, current: boolean) {
    setError(null)
    setRows(prev => prev.map(u => u.id === userId ? { ...u, survivor_enabled: !current } : u))
    startTransition(async () => {
      const result = await setSurvivorEnabled(userId, !current)
      if (result.error) {
        setError(result.error)
        setRows(prev => prev.map(u => u.id === userId ? { ...u, survivor_enabled: current } : u))
      }
    })
  }

  return (
    <div className="card divide-y divide-navy-800/50">
      {error && (
        <div className="px-4 py-3 text-sm text-rose-400">{error}</div>
      )}
      {rows.map(u => (
        <div key={u.id} className="flex items-center justify-between px-4 py-3">
          <span className="text-sm font-medium text-white">{u.display_name ?? u.id}</span>
          <button
            onClick={() => toggle(u.id, u.survivor_enabled)}
            disabled={isPending}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors disabled:opacity-50 ${
              u.survivor_enabled
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'bg-navy-800 text-navy-400'
            }`}
          >
            {u.survivor_enabled ? 'Enabled' : 'Disabled'}
          </button>
        </div>
      ))}
    </div>
  )
}
