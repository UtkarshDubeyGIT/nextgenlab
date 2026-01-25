import { createClient } from '@/utils/supabase/server'
import { StatsWidget } from './StatsWidget'
import { RecentProjects } from './RecentProjects'
import { PendingModeration } from './PendingModeration'
import { QuickActions } from './QuickActions'

interface ManagerDashboardProps {
  userId: string
}

export async function ManagerDashboard({ userId: _userId }: ManagerDashboardProps) {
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

  // Get recent projects
  const recentProjects = projects?.slice(0, 5) || []

  // For now, pending discussions is 0 (will be implemented in Task 6)
  const pendingDiscussions = 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Manager Dashboard</h1>
        <p className="text-muted-foreground">
          Manage projects and moderate community content
        </p>
      </div>

      <StatsWidget
        totalProjects={totalProjects}
        publishedProjects={publishedProjects}
        draftProjects={draftProjects}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentProjects projects={recentProjects} showActions />
        <PendingModeration
          pendingProjects={draftProjects}
          pendingDiscussions={pendingDiscussions}
        />
      </div>

      <QuickActions role="manager" />
    </div>
  )
}
