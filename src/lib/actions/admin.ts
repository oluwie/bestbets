'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function setSurvivorEnabled(userId: string, enabled: boolean) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const profileResult = await supabase.from('profiles').select('is_admin').eq('id', user.id).single()
  const profile = profileResult.data as { is_admin: boolean } | null
  if (!profile?.is_admin) return { error: 'Forbidden — admin only' }

  const admin = createAdminClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (admin.from('profiles') as any)
    .update({ survivor_enabled: enabled })
    .eq('id', userId)

  if (error) return { error: error.message }

  revalidatePath('/admin/survivor')
  return { success: true }
}
