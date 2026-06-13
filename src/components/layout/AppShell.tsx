import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { NavBar } from '@/components/ui/NavBar'

export default async function AppShell({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const profileResult = await supabase
    .from('profiles')
    .select('display_name, is_admin')
    .eq('id', user.id)
    .single()
  const profile = profileResult.data as { display_name: string | null; is_admin: boolean } | null

  return (
    <div className="bg-field min-h-screen">
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-64 opacity-20"
        style={{ background: 'radial-gradient(ellipse 80% 100% at 50% 0%, rgba(251,191,36,0.2) 0%, transparent 70%)' }}
      />
      <NavBar
        displayName={profile?.display_name ?? user.email ?? 'Player'}
        isAdmin={profile?.is_admin ?? false}
      />
      <main className="mx-auto max-w-4xl px-4 py-8 animate-fade-in">
        {children}
      </main>
    </div>
  )
}
