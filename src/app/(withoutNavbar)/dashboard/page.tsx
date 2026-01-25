import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { getUserRole } from '@/utils/roles'
import { AdminDashboard } from '@/components/dashboard/AdminDashboard'
import { ManagerDashboard } from '@/components/dashboard/ManagerDashboard'
import { MemberDashboard } from '@/components/dashboard/MemberDashboard'
import { DashboardHeader } from '@/components/dashboard/DashboardHeader'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const role = await getUserRole(user.id)

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <DashboardHeader />
        {role === 'admin' && <AdminDashboard userId={user.id} />}
        {role === 'manager' && <ManagerDashboard userId={user.id} />}
        {role === 'member' && <MemberDashboard userId={user.id} />}
      </div>
    </div>
  )
}
