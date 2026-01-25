import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Eye, Calendar, Github, Globe, FileText, Users } from 'lucide-react'
import Link from 'next/link'

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const supabase = await createClient()

  // Fetch project by slug (must be active and published)
  const { data: project, error } = await supabase
    .from('projects')
    .select(`
      *,
      category:categories(id, name, slug)
    `)
    .eq('slug', slug)
    .eq('status', 'active')
    .not('published_at', 'is', null)
    .single()

  if (error || !project) {
    notFound()
  }

  // Increment view count (fire and forget)
  supabase
    .from('projects')
    .update({ view_count: (project.view_count || 0) + 1 })
    .eq('id', project.id)
    .then(() => {
      // View count updated
    })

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
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <div className="container mx-auto px-4 py-12 max-w-5xl">
        {/* Back Button */}
        <Link href="/projects">
          <Button variant="ghost" className="mb-6">
            ← Back to Projects
          </Button>
        </Link>

        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-wrap items-start gap-3 mb-4">
            <h1 className="text-4xl font-bold flex-1">{project.title}</h1>
            <Badge
              className={typeColors[project.project_type] || 'bg-gray-100 text-gray-800'}
            >
              {typeLabels[project.project_type] || project.project_type}
            </Badge>
            {project.category && (
              <Badge variant="secondary">{project.category.name}</Badge>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-6 text-muted-foreground mb-6">
            {project.published_at && (
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>Published {new Date(project.published_at).toLocaleDateString()}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4" />
              <span>{project.view_count || 0} views</span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Description */}
            <Card>
              <CardContent className="pt-6">
                <h2 className="text-2xl font-semibold mb-4">Description</h2>
                <div className="prose dark:prose-invert max-w-none">
                  {project.description ? (
                    <p className="whitespace-pre-wrap">{project.description}</p>
                  ) : (
                    <p className="text-muted-foreground">No description available.</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Tags */}
            {project.tags && project.tags.length > 0 && (
              <Card>
                <CardContent className="pt-6">
                  <h2 className="text-2xl font-semibold mb-4">Tags</h2>
                  <div className="flex flex-wrap gap-2">
                    {project.tags.map((tag: string, index: number) => (
                      <Badge key={index} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Authors */}
            {project.authors && project.authors.length > 0 && (
              <Card>
                <CardContent className="pt-6">
                  <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Authors
                  </h2>
                  <ul className="list-disc list-inside space-y-1">
                    {project.authors.map((author: string, index: number) => (
                      <li key={index}>{author}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* Publication Info */}
            {(project.publication_venue || project.publication_year || project.doi) && (
              <Card>
                <CardContent className="pt-6">
                  <h2 className="text-2xl font-semibold mb-4">Publication Information</h2>
                  <div className="space-y-2">
                    {project.publication_venue && (
                      <p>
                        <span className="font-medium">Venue:</span> {project.publication_venue}
                      </p>
                    )}
                    {project.publication_year && (
                      <p>
                        <span className="font-medium">Year:</span> {project.publication_year}
                      </p>
                    )}
                    {project.doi && (
                      <p>
                        <span className="font-medium">DOI:</span>{' '}
                        <a
                          href={`https://doi.org/${project.doi}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline"
                        >
                          {project.doi}
                        </a>
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Links & Info */}
          <div className="space-y-6">
            {/* Links */}
            <Card>
              <CardContent className="pt-6">
                <h2 className="text-xl font-semibold mb-4">Links</h2>
                <div className="space-y-3">
                  {project.github_url && (
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      asChild
                    >
                      <a
                        href={project.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Github className="w-4 h-4 mr-2" />
                        GitHub Repository
                      </a>
                    </Button>
                  )}
                  {project.demo_url && (
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      asChild
                    >
                      <a
                        href={project.demo_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Globe className="w-4 h-4 mr-2" />
                        Live Demo
                      </a>
                    </Button>
                  )}
                  {project.paper_url && (
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      asChild
                    >
                      <a
                        href={project.paper_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        Research Paper
                      </a>
                    </Button>
                  )}
                  {project.documentation_url && (
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      asChild
                    >
                      <a
                        href={project.documentation_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        Documentation
                      </a>
                    </Button>
                  )}
                  {!project.github_url && !project.demo_url && !project.paper_url && !project.documentation_url && (
                    <p className="text-muted-foreground text-sm">No links available.</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Project Updates Link */}
            <Card>
              <CardContent className="pt-6">
                <Link href={`/projects/${project.slug}/updates`}>
                  <Button variant="outline" className="w-full">
                    View Updates
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
