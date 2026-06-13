'use server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function login(formData: FormData) {
  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  })
  if (error) redirect(`/auth/login?error=${encodeURIComponent(error.message)}`)
  revalidatePath('/', 'layout')
  redirect('/')
}

export async function signup(formData: FormData) {
  const supabase = await createClient()
  const email       = formData.get('email') as string
  const password    = formData.get('password') as string
  const displayName = formData.get('display_name') as string
  const { error } = await supabase.auth.signUp({
    email, password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback`,
      data: { display_name: displayName },
    },
  })
  if (error) redirect(`/auth/signup?error=${encodeURIComponent(error.message)}`)
  redirect('/auth/login?message=' + encodeURIComponent('Check your email to confirm your account.'))
}

export async function resetPassword(formData: FormData) {
  const supabase = await createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(
    formData.get('email') as string,
    { redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback?next=/auth/update-password` }
  )
  if (error) redirect(`/auth/reset-password?error=${encodeURIComponent(error.message)}`)
  redirect('/auth/reset-password?message=' + encodeURIComponent("If that email is registered, you'll receive a reset link shortly."))
}

export async function updatePassword(formData: FormData) {
  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({ password: formData.get('password') as string })
  if (error) redirect(`/auth/update-password?error=${encodeURIComponent(error.message)}`)
  redirect('/auth/login?message=' + encodeURIComponent('Password updated. Please sign in.'))
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
  redirect('/auth/login')
}
