import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Calendar, Eye, ExternalLink } from 'lucide-react'
import Link from 'next/link'

interface Project {
  id: string
  title: string
  slug: string
  status: string
  published_at: string | null
  view_count: number
  project_type: string
}

interface RecentProjectsProps {
  projects: Project[]
  showActions?: boolean
}

export function RecentProjects({ projects, showActions = false }: RecentProjectsProps) {
  const typeLabels: Record<string, string> = {
    research_paper: 'Research Paper',
    software: 'Software',
    dataset: 'Dataset',
    experiment: 'Experiment',
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Recent Projects</CardTitle>
          {showActions && (
            <Link href="/dashboard/admin/projects">
              <Button variant="outline" size="sm">
                Manage All
              </Button>
            </Link>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {projects.length > 0 ? (
          <div className="space-y-4">
            {projects.slice(0, 5).map((project) => (
              <div
                key={project.id}
                className="flex items-start justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-start gap-2 mb-2">
                    <Link href={`/projects/${project.slug}`}>
                      <h3 className="font-semibold hover:text-primary transition-colors">
                        {project.title}
                      </h3>
                    </Link>
                    <Badge variant="secondary" className="text-xs">
                      {typeLabels[project.project_type] || project.project_type}
                    </Badge>
                    {project.published_at ? (
                      <Badge className="bg-green-100 text-green-800">Published</Badge>
                    ) : (
                      <Badge variant="outline">Draft</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    {project.published_at && (
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>
                          {new Date(project.published_at).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      <span>{project.view_count || 0} views</span>
                    </div>
                  </div>
                </div>
                {showActions && (
                  <Link href={`/dashboard/admin/projects`}>
                    <Button variant="ghost" size="sm">
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  </Link>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-center py-8">
            No projects yet. {showActions && 'Create your first project!'}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
