import type { Metadata } from 'next'
import Link from 'next/link'
import { UpdatePasswordForm } from '@/components/auth/UpdatePasswordForm'
export const metadata: Metadata = { title: 'Update Password' }
interface Props { searchParams: Promise<{ error?: string }> }
export default async function UpdatePasswordPage({ searchParams }: Props) {
  const params = await searchParams
  return (
    <div className="card p-8">
      <h1 className="mb-1 font-display text-2xl font-bold text-white">Choose new password</h1>
      <p className="mb-6 text-sm text-navy-400">Must be at least 8 characters</p>
      {params.error && (
        <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">{params.error}</div>
      )}
      <UpdatePasswordForm />
      <p className="mt-6 text-center text-sm text-navy-400">
        <Link href="/auth/login" className="text-gold-400 hover:text-gold-300">← Back to sign in</Link>
      </p>
    </div>
  )
}
