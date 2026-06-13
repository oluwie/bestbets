import type { Metadata } from 'next'
import Link from 'next/link'
import { SignupForm } from '@/components/auth/SignupForm'
export const metadata: Metadata = { title: 'Create Account' }
interface Props { searchParams: Promise<{ error?: string; message?: string }> }
export default async function SignupPage({ searchParams }: Props) {
  const params = await searchParams
  return (
    <div className="card p-8">
      <h1 className="mb-1 font-display text-2xl font-bold text-white">Create account</h1>
      <p className="mb-6 text-sm text-navy-400">Join the picks league</p>
      {params.error && (
        <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">{params.error}</div>
      )}
      {params.message && (
        <div className="mb-4 rounded-xl border border-gold-400/30 bg-gold-400/10 px-4 py-3 text-sm text-gold-400">{params.message}</div>
      )}
      <SignupForm />
      <p className="mt-6 text-center text-sm text-navy-400">
        Already have an account?{' '}
        <Link href="/auth/login" className="text-gold-400 hover:text-gold-300 font-medium">Sign in</Link>
      </p>
    </div>
  )
}
