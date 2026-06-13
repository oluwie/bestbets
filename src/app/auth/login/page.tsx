import type { Metadata } from 'next'
import Link from 'next/link'
import { LoginForm } from '@/components/auth/LoginForm'
export const metadata: Metadata = { title: 'Sign In' }
interface Props { searchParams: Promise<{ error?: string; message?: string }> }
export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams
  return (
    <div className="card p-8">
      <h1 className="mb-1 font-display text-2xl font-bold text-white">Welcome back</h1>
      <p className="mb-6 text-sm text-navy-400">Sign in to submit your picks</p>
      {params.error && (
        <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">{params.error}</div>
      )}
      {params.message && (
        <div className="mb-4 rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-400">{params.message}</div>
      )}
      <LoginForm />
      <div className="mt-6 flex flex-col gap-2 text-center text-sm text-navy-400">
        <Link href="/auth/reset-password" className="hover:text-gold-400 transition-colors">Forgot your password?</Link>
        <span>No account?{' '}
          <Link href="/auth/signup" className="text-gold-400 hover:text-gold-300 font-medium">Sign up</Link>
        </span>
      </div>
    </div>
  )
}
