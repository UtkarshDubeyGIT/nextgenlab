'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { createClient } from '@/utils/supabase/server'

export async function login(formData: FormData) {
  const supabase = await createClient()

  // type-casting here for convenience
  // in practice, you should validate your inputs
  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  // Validate inputs
  if (!data.email || !data.password) {
    return { error: 'Email and password are required' }
  }

  const { data: authData, error } = await supabase.auth.signInWithPassword(data)

  if (error) {
    // Handle specific error cases
    if (error.message.includes('rate limit')) {
      return { 
        error: 'Too many login attempts. Please wait a few minutes before trying again.' 
      }
    }
    
    if (error.message.includes('Email not confirmed')) {
      return { 
        error: 'Please check your email and confirm your account before signing in.' 
      }
    }
    
    return { error: error.message }
  }

  // Check if user needs email confirmation
  if (authData.user && !authData.user.email_confirmed_at) {
    return { 
      error: 'Please check your email and confirm your account before signing in.' 
    }
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

// export async function signup(formData: FormData) {
//   const supabase = await createClient()

//   // type-casting here for convenience
//   // in practice, you should validate your inputs
//   const data = {
//     email: formData.get('email') as string,
//     password: formData.get('password') as string,
//   }

//   const { error } = await supabase.auth.signUp(data)

//   if (error) {
//     redirect('/error')
//   }

//   revalidatePath('/', 'layout')
//   redirect('/account')
// }