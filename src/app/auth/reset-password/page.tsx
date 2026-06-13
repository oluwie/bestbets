import type { Metadata } from 'next'
import Link from 'next/link'
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm'
export const metadata: Metadata = { title: 'Reset Password' }
interface Props { searchParams: Promise<{ error?: string; message?: string }> }
export default async function ResetPasswordPage({ searchParams }: Props) {
  const params = await searchParams
  return (
    <div className="card p-8">
      <h1 className="mb-1 font-display text-2xl font-bold text-white">Reset password</h1>
      <p className="mb-6 text-sm text-navy-400">We&apos;ll send a reset link to your email</p>
      {params.error && (
        <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">{params.error}</div>
      )}
      {params.message && (
        <div className="mb-4 rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-400">{params.message}</div>
      )}
      <ResetPasswordForm />
      <p className="mt-6 text-center text-sm text-navy-400">
        <Link href="/auth/login" className="text-gold-400 hover:text-gold-300">← Back to sign in</Link>
      </p>
    </div>
  )
}
