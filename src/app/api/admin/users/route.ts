import { createClient } from '@/utils/supabase/server'
import { requireRole } from '@/utils/roles'
import { NextResponse } from 'next/server'

/**
 * GET /api/admin/users
 * List all users with their roles (admin only)
 */
export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
  }

  // Check if user is admin
  const isAdmin = await requireRole(user.id, ['admin'])
  if (!isAdmin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  // Get all user roles
  const { data: rolesData, error: rolesError } = await supabase
    .from('user_roles')
    .select('user_id, role, created_at')

  if (rolesError) {
    return NextResponse.json(
      { error: rolesError.message },
      { status: 500 }
    )
  }

  // For each role, try to get user email from auth.users via a database function
  // Since we can't directly query auth.users, we'll use the user_roles data
  // and fetch user emails separately if needed
  
  // Alternative: Create a database view or function that joins user_roles with auth.users
  // For now, we'll return what we have and let the client handle missing emails
  
  const users = rolesData?.map(role => ({
    id: role.user_id,
    role: role.role,
    created_at: role.created_at,
  })) || []

  return NextResponse.json({ users })
}
