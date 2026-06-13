import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')
  const week = getCurrentNFLWeek()
  redirect(`/week/${week}`)
}

function getCurrentNFLWeek(): number {
  const seasonStart = new Date('2025-09-04T00:00:00Z')
  const msPerWeek = 7 * 24 * 60 * 60 * 1000
  const week = Math.floor((Date.now() - seasonStart.getTime()) / msPerWeek) + 1
  return Math.max(1, Math.min(18, week))
}
