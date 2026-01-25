import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Calendar } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ProjectUpdatesClient } from './ProjectUpdatesClient'
import { getCurrentUserRole } from '@/utils/roles'

export default async function ProjectUpdatesPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const supabase = await createClient()

  // Fetch project by slug
  const { data: project, error } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .single()

  if (error || !project) {
    notFound()
  }

  // Check if user can add updates (admin/manager)
  const userRole = await getCurrentUserRole()
  const canAddUpdates = userRole === 'admin' || userRole === 'manager'

  // For now, we'll use a simple approach - in the future, you can add a project_updates table
  // For now, we'll show a placeholder that can be extended

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Back Button */}
        <div className="mb-6 flex items-center justify-between">
          <Link href={`/projects/${project.slug}`}>
            <Button variant="ghost">← Back to Project</Button>
          </Link>
          {canAddUpdates && (
            <ProjectUpdatesClient projectId={project.id} projectSlug={project.slug} />
          )}
        </div>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Project Updates</h1>
          <p className="text-muted-foreground">
            Latest updates and announcements for {project.title}
          </p>
        </div>

        {/* Updates List */}
        <div className="space-y-4">
          {/* Placeholder - In the future, fetch from project_updates table */}
          <Card>
            <CardContent className="pt-6">
              <p className="text-muted-foreground text-center py-8">
                No updates yet. {canAddUpdates && 'Add an update to keep the community informed!'}
              </p>
            </CardContent>
          </Card>

          {/* Example update structure (for future implementation) */}
          {false && (
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle>Update Title</CardTitle>
                  <Badge variant="secondary">New</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Update content goes here...
                </p>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span>Published on {new Date().toLocaleDateString()}</span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
