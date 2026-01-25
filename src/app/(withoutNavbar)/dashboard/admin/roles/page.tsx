import { createClient } from '@/utils/supabase/server'
import { requireServerRole } from '@/utils/server-role-check'
import { RoleManagementClient } from './RoleManagementClient'

export default async function RoleManagementPage() {
  // ✅ SERVER-SIDE ROLE CHECK - This is secure and cannot be bypassed
  await requireServerRole(['admin'])

  const supabase = await createClient()

  // Fetch all users with their roles from the API
  // The API route will handle fetching users securely
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  let usersWithRoles = []

  try {
    const response = await fetch(`${baseUrl}/api/admin/users`, {
      cache: 'no-store',
    })
    
    if (response.ok) {
      const data = await response.json()
      usersWithRoles = data.users.map((u: { id: string; role: string; created_at: string }) => ({
        id: u.id,
        email: 'User', // Email not available without service role
        role: u.role,
        created_at: u.created_at,
      }))
    }
  } catch (error) {
    console.error('Error fetching users:', error)
  }

  // Fallback: Fetch from user_roles table directly
  if (usersWithRoles.length === 0) {
    const { data: rolesData } = await supabase
      .from('user_roles')
      .select('user_id, role, created_at')
      .order('created_at', { ascending: false })

    usersWithRoles = (rolesData || []).map(role => ({
      id: role.user_id,
      email: 'User',
      role: role.role,
      created_at: role.created_at,
    }))
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Role Management</h1>
      <p className="text-muted-foreground mb-6">
        Manage user roles. Only admins can access this page.
      </p>
      <RoleManagementClient initialUsers={usersWithRoles} />
    </div>
  )
}
