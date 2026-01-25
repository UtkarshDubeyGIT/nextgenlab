'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'

type UserRole = 'admin' | 'manager' | 'member'

interface RoleGuardProps {
  allowedRoles: UserRole[]
  children: React.ReactNode
  fallback?: React.ReactNode
}

/**
 * ⚠️ SECURITY WARNING: This is a CLIENT-SIDE component for UX only!
 * 
 * Client-side role checks can be bypassed by manipulating JavaScript.
 * This component should ONLY be used for:
 * - Hiding/showing UI elements (UX)
 * - Client-side navigation hints
 * 
 * NEVER rely on this for security! Always implement server-side checks:
 * - Use server components with requireRole() in page.tsx
 * - Verify roles in API routes and server actions
 * - Use RLS policies in Supabase
 * 
 * Example server-side protection:
 * ```tsx
 * // app/admin/page.tsx (Server Component)
 * export default async function AdminPage() {
 *   const supabase = await createClient()
 *   const { data: { user } } = await supabase.auth.getUser()
 *   if (!user) redirect('/login')
 *   
 *   const hasAccess = await requireRole(user.id, ['admin'])
 *   if (!hasAccess) redirect('/dashboard')
 *   
 *   return <AdminContent />
 * }
 * ```
 */
export function RoleGuard({ 
  allowedRoles, 
  children,
  fallback = <div>Loading...</div>
}: RoleGuardProps) {
  const [hasAccess, setHasAccess] = useState<boolean | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    async function checkRole() {
      try {
        const supabase = createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        
        if (authError || !user) {
          router.push('/login')
          return
        }

        const { data: roleData, error: roleError } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .single()

        if (roleError) {
          console.error('Error fetching user role:', roleError)
          router.push('/dashboard')
          return
        }

        const userRole = (roleData?.role as UserRole) || 'member'
        
        if (allowedRoles.includes(userRole)) {
          setHasAccess(true)
        } else {
          setHasAccess(false)
          router.push('/dashboard')
        }
      } catch (error) {
        console.error('Error in RoleGuard:', error)
        router.push('/dashboard')
      } finally {
        setIsLoading(false)
      }
    }

    checkRole()
  }, [allowedRoles, router])

  if (isLoading || hasAccess === null) {
    return <>{fallback}</>
  }

  if (!hasAccess) {
    return null
  }

  return <>{children}</>
}
