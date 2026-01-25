import { createClient } from '@/utils/supabase/server'
import { UserActivity } from './UserActivity'
import { QuickActions } from './QuickActions'
import { RecentProjects } from './RecentProjects'

interface MemberDashboardProps {
  userId: string
}

export async function MemberDashboard({ userId }: MemberDashboardProps) {
  const supabase = await createClient()

  // Fetch user's projects (if they created any)
  const { data: myProjects } = await supabase
    .from('projects')
    .select('id, title, slug, status, published_at, view_count, project_type')
    .eq('created_by', userId)
    .order('created_at', { ascending: false })

  const myProjectsCount = myProjects?.length || 0

  // For now, discussions count is 0 (will be implemented in Task 6)
  const myDiscussionsCount = 0

  // Get recent published projects for members to see
  const { data: recentPublishedProjects } = await supabase
    .from('projects')
    .select('id, title, slug, status, published_at, view_count, project_type')
    .eq('status', 'active')
    .not('published_at', 'is', null)
    .order('published_at', { ascending: false })
    .limit(5)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">My Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome! Here&apos;s your personal overview
        </p>
      </div>

      <UserActivity
        myProjects={myProjectsCount}
        myDiscussions={myDiscussionsCount}
      />

      <RecentProjects projects={recentPublishedProjects || []} />

      <QuickActions role="member" />
    </div>
  )
}
