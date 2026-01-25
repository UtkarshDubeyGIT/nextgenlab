import { createClient } from '@/utils/supabase/server'

export type UserRole = 'admin' | 'manager' | 'member'

/**
 * Get the role of a user by their user ID
 * @param userId - The user's UUID
 * @returns The user's role, defaults to 'member' if not found
 */
export async function getUserRole(userId: string): Promise<UserRole> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)
    .single()
  
  return (data?.role as UserRole) || 'member'
}

/**
 * Check if a user has one of the allowed roles
 * @param userId - The user's UUID
 * @param allowedRoles - Array of roles that are allowed
 * @returns true if user has one of the allowed roles, false otherwise
 */
export async function requireRole(
  userId: string, 
  allowedRoles: UserRole[]
): Promise<boolean> {
  const role = await getUserRole(userId)
  return allowedRoles.includes(role)
}

/**
 * Get the current user's role from the session
 * @returns The current user's role, or null if not authenticated
 */
export async function getCurrentUserRole(): Promise<UserRole | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return null
  }
  
  return await getUserRole(user.id)
}
