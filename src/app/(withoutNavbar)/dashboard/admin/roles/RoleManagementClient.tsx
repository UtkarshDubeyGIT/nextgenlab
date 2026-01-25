'use client'

import { useState, useTransition } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { updateUserRole } from './actions'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

type UserRole = 'admin' | 'manager' | 'member'

interface UserWithRole {
  id: string
  email: string
  role: UserRole
  created_at: string
}

interface RoleManagementClientProps {
  initialUsers: UserWithRole[]
}

export function RoleManagementClient({ initialUsers }: RoleManagementClientProps) {
  const [users, setUsers] = useState(initialUsers)
  const [isPending, startTransition] = useTransition()

  const handleRoleChange = (userId: string, newRole: UserRole) => {
    startTransition(async () => {
      const result = await updateUserRole(userId, newRole)
      
      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success('Role updated successfully')
        // Update local state
        setUsers(prevUsers =>
          prevUsers.map(user =>
            user.id === userId ? { ...user, role: newRole } : user
          )
        )
      }
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>All Users</CardTitle>
        <CardDescription>
          Click on a role to change it. Changes take effect immediately.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {users.map((user) => (
            <div
              key={user.id}
              className="flex items-center justify-between p-4 border rounded-lg"
            >
              <div className="flex-1">
                <div className="font-medium">{user.email}</div>
                <div className="text-sm text-muted-foreground">
                  User ID: {user.id.slice(0, 8)}...
                </div>
                <div className="text-xs text-muted-foreground">
                  Joined: {new Date(user.created_at).toLocaleDateString()}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <select
                  value={user.role}
                  onChange={(e) => handleRoleChange(user.id, e.target.value as UserRole)}
                  disabled={isPending}
                  className={cn(
                    "flex h-10 w-32 rounded-md border border-input bg-background px-3 py-2 text-sm",
                    "ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium",
                    "placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2",
                    "focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  )}
                >
                  <option value="member">Member</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
          ))}
        </div>
        {users.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            No users found.
          </div>
        )}
      </CardContent>
    </Card>
  )
}
