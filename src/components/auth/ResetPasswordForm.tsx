'use client'
import { useTransition } from 'react'
import { resetPassword } from '@/lib/actions/auth'
export function ResetPasswordForm() {
  const [isPending, startTransition] = useTransition()
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    startTransition(() => resetPassword(new FormData(e.currentTarget)))
  }
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-navy-300">Email address</label>
        <input id="email" name="email" type="email" required autoComplete="email"
          placeholder="you@example.com" className="input" disabled={isPending}/>
      </div>
      <button type="submit" className="btn-primary mt-2" disabled={isPending}>
        {isPending ? <span className="flex items-center justify-center gap-2"><Spinner/> Sending link…</span> : 'Send reset link'}
      </button>
    </form>
  )
}
function Spinner() {
  return (
    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
    </svg>
  )
}
