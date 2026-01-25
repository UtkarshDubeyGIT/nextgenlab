'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { createClient } from '@/utils/supabase/server'

export async function signup(formData: FormData) {
  const supabase = await createClient()

  // type-casting here for convenience
  // in practice, you should validate your inputs
  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  // Sign up the user
  const { data: authData, error: authError } = await supabase.auth.signUp(data);

  if (authError) {
    return { error: authError.message };
  }

  // Auto-assign member role
  if (authData.user) {
    const { error: roleError } = await supabase.from("user_roles").insert({
      user_id: authData.user.id,
      role: "member",
    });
    
    if (roleError) {
      return { error: `Account created but role assignment failed: ${roleError.message}` };
    }
  }
  
  revalidatePath('/', 'layout')
  redirect('/dashboard')
}
