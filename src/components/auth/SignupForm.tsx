'use client'
import { useTransition } from 'react'
import { signup } from '@/lib/actions/auth'
export function SignupForm() {
  const [isPending, startTransition] = useTransition()
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    startTransition(() => signup(new FormData(e.currentTarget)))
  }
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="display_name" className="mb-1.5 block text-sm font-medium text-navy-300">Display name</label>
        <input id="display_name" name="display_name" type="text" required minLength={2} maxLength={32}
          placeholder="Your name in the league" className="input" disabled={isPending}/>
      </div>
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-navy-300">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email"
          placeholder="you@example.com" className="input" disabled={isPending}/>
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-navy-300">Password</label>
        <input id="password" name="password" type="password" required minLength={8}
          placeholder="At least 8 characters" className="input" disabled={isPending}/>
      </div>
      <button type="submit" className="btn-primary mt-2" disabled={isPending}>
        {isPending ? <span className="flex items-center justify-center gap-2"><Spinner/> Creating account…</span> : 'Create account'}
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
