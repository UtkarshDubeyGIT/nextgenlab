import { createClient } from '@/utils/supabase/server'
import { StatsWidget } from './StatsWidget'
import { RecentProjects } from './RecentProjects'
import { PendingModeration } from './PendingModeration'
import { QuickActions } from './QuickActions'

interface AdminDashboardProps {
  userId: string
}

export async function AdminDashboard({ userId: _userId }: AdminDashboardProps) {
  // userId is part of the interface but not currently used
  void _userId;
  const supabase = await createClient()

  // Fetch all projects
  const { data: projects } = await supabase
    .from('projects')
    .select('id, title, slug, status, published_at, view_count, project_type')
    .order('created_at', { ascending: false })

  const totalProjects = projects?.length || 0
  const publishedProjects = projects?.filter((p) => p.published_at !== null).length || 0
  const draftProjects = projects?.filter((p) => p.published_at === null).length || 0

  // Calculate total views
  const totalViews = projects?.reduce((sum, p) => sum + (p.view_count || 0), 0) || 0

  // Fetch total users (from user_roles)
  const { data: userRoles } = await supabase
    .from('user_roles')
    .select('user_id')
  const totalUsers = userRoles?.length || 0

  // Get recent projects
  const recentProjects = projects?.slice(0, 5) || []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your organization&apos;s projects and users
        </p>
      </div>

      <StatsWidget
        totalProjects={totalProjects}
        publishedProjects={publishedProjects}
        draftProjects={draftProjects}
        totalUsers={totalUsers}
        totalViews={totalViews}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentProjects projects={recentProjects} showActions />
        <PendingModeration pendingProjects={draftProjects} />
      </div>

      <QuickActions role="admin" />
    </div>
  )
}
