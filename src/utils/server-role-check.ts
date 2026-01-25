import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { requireRole, type UserRole } from '@/utils/roles'

/**
 * Server-side role check helper for page components
 * 
 * Use this in your page.tsx files to protect routes server-side.
 * This is the SECURE way to check roles - cannot be bypassed.
 * 
 * @example
 * ```tsx
 * // app/admin/page.tsx
 * export default async function AdminPage() {
 *   await requireServerRole(['admin'])
 *   return <AdminContent />
 * }
 * ```
 * 
 * @param allowedRoles - Array of roles that can access this page
 * @throws Redirects to /login if not authenticated
 * @throws Redirects to /dashboard if role doesn't match
 */
export async function requireServerRole(allowedRoles: UserRole[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const hasAccess = await requireRole(user.id, allowedRoles)
  if (!hasAccess) {
    redirect('/dashboard')
  }

  return user
}

/**
 * Get current user and verify they have one of the allowed roles
 * Returns user object if authorized, null otherwise
 * 
 * Use this when you need the user object but want to handle unauthorized access yourself
 * 
 * @example
 * ```tsx
 * const user = await getAuthorizedUser(['admin', 'manager'])
 * if (!user) {
 *   return <Unauthorized />
 * }
 * ```
 */
export async function getAuthorizedUser(allowedRoles: UserRole[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  const hasAccess = await requireRole(user.id, allowedRoles)
  if (!hasAccess) {
    return null
  }

  return user
}
