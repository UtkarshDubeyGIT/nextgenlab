'use server'

import { createClient } from '@/utils/supabase/server'
import { requireRole, type UserRole } from '@/utils/roles'
import { revalidatePath } from 'next/cache'

/**
 * Update a user's role (admin only)
 */
export async function updateUserRole(
  userId: string,
  newRole: UserRole
): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  // Check if current user is admin
  const isAdmin = await requireRole(user.id, ['admin'])
  if (!isAdmin) {
    return { error: 'Only admins can change user roles' }
  }

  // Validate role
  if (!['admin', 'manager', 'member'].includes(newRole)) {
    return { error: 'Invalid role' }
  }

  // Prevent users from removing their own admin role
  if (userId === user.id && newRole !== 'admin') {
    return { error: 'You cannot remove your own admin role' }
  }

  // Update or insert role
  const { error } = await supabase
    .from('user_roles')
    .upsert(
      {
        user_id: userId,
        role: newRole,
      },
      {
        onConflict: 'user_id',
      }
    )

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/admin/roles')
  return {}
}
