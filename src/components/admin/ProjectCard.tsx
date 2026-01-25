import Link from 'next/link'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ExternalLink, Eye, Calendar } from 'lucide-react'

interface Project {
  id: string
  title: string
  slug: string
  description: string | null
  project_type: string
  status: string
  view_count: number
  published_at: string | null
  category?: {
    id: string
    name: string
    slug: string
  } | null
  tags?: string[]
  github_url?: string | null
  demo_url?: string | null
  paper_url?: string | null
}

interface ProjectCardProps {
  project: Project
}

export function ProjectCard({ project }: ProjectCardProps) {
  const typeColors: Record<string, string> = {
    research_paper: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    software: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    dataset: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    experiment: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
  }

  const typeLabels: Record<string, string> = {
    research_paper: 'Research Paper',
    software: 'Software',
    dataset: 'Dataset',
    experiment: 'Experiment',
  }

  return (
    <Card className="h-full flex flex-col hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between gap-2 mb-2">
          <Link href={`/projects/${project.slug}`}>
            <h3 className="text-xl font-semibold hover:text-primary transition-colors line-clamp-2">
              {project.title}
            </h3>
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge
            className={typeColors[project.project_type] || 'bg-gray-100 text-gray-800'}
          >
            {typeLabels[project.project_type] || project.project_type}
          </Badge>
          {project.category && (
            <Badge variant="secondary">{project.category.name}</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        <p className="text-muted-foreground mb-4 line-clamp-3 flex-1">
          {project.description || 'No description available.'}
        </p>
        
        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
          <div className="flex items-center gap-1">
            <Eye className="w-4 h-4" />
            <span>{project.view_count || 0}</span>
          </div>
          {project.published_at && (
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>{new Date(project.published_at).getFullYear()}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href={`/projects/${project.slug}`}>
            <Button variant="outline" size="sm" className="w-full">
              View Details
            </Button>
          </Link>
          {project.github_url && (
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="flex-1"
            >
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="w-4 h-4 mr-1" />
                Code
              </a>
            </Button>
          )}
          {project.demo_url && (
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="flex-1"
            >
              <a
                href={project.demo_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="w-4 h-4 mr-1" />
                Demo
              </a>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
