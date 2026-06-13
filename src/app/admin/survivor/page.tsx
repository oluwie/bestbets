import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import SurvivorAdminTable from '@/components/admin/SurvivorAdminTable'

export const metadata: Metadata = { title: 'Admin · Survivor' }

export default async function AdminSurvivorPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const adminResult = await supabase.from('profiles').select('is_admin').eq('id', user.id).single()
  const profile = adminResult.data as { is_admin: boolean } | null
  if (!profile?.is_admin) redirect('/')

  const usersResult = await supabase
    .from('profiles')
    .select('id, display_name, survivor_enabled')
    .order('display_name')
  const users = (usersResult.data ?? []) as { id: string; display_name: string | null; survivor_enabled: boolean }[]

  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-bold text-white">
        Survivor <span className="text-gold-400">Access</span>
      </h1>
      <p className="mb-4 text-sm text-navy-400">Toggle which users can participate in Survivor.</p>
      <SurvivorAdminTable users={users} />
    </div>
  )
}
