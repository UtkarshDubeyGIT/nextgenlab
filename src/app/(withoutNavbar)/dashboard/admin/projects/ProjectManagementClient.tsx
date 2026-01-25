'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ProjectForm } from '@/components/admin/ProjectForm'
import { ProjectCard } from '@/components/admin/ProjectCard'
import { Plus, Edit, Trash2 } from 'lucide-react'
import { deleteProject, publishProject, unpublishProject } from './actions'
import { toast } from 'sonner'

interface Project {
  id: string
  title: string
  slug: string
  description: string | null
  project_type: string
  status: string
  view_count: number
  published_at: string | null
  category_id: string | null
  category?: {
    id: string
    name: string
    slug: string
  } | null
}

interface Category {
  id: string
  name: string
  slug: string
}

interface ProjectManagementClientProps {
  initialProjects: Project[]
  categories: Category[]
}

export function ProjectManagementClient({
  initialProjects,
  categories,
}: ProjectManagementClientProps) {
  const [projects, setProjects] = useState(initialProjects)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [isPending, startTransition] = useTransition()

  const handleDelete = (projectId: string) => {
    if (!confirm('Are you sure you want to delete this project?')) {
      return
    }

    startTransition(async () => {
      const result = await deleteProject(projectId)
      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success('Project deleted successfully')
        setProjects(projects.filter((p) => p.id !== projectId))
      }
    })
  }

  const handlePublish = (projectId: string) => {
    startTransition(async () => {
      const result = await publishProject(projectId)
      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success('Project published successfully')
        setProjects(
          projects.map((p) =>
            p.id === projectId
              ? { ...p, status: 'active', published_at: new Date().toISOString() }
              : p
          )
        )
      }
    })
  }

  const handleUnpublish = (projectId: string) => {
    startTransition(async () => {
      const result = await unpublishProject(projectId)
      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success('Project unpublished successfully')
        setProjects(
          projects.map((p) =>
            p.id === projectId ? { ...p, status: 'active', published_at: null } : p
          )
        )
      }
    })
  }

  const handleFormSuccess = () => {
    setIsFormOpen(false)
    setEditingProject(null)
    // Refresh projects list
    window.location.reload()
  }

  const handleEdit = (project: Project) => {
    setEditingProject(project)
    setIsFormOpen(true)
  }

  const handleNew = () => {
    setEditingProject(null)
    setIsFormOpen(true)
  }

  // Published projects have published_at set, drafts don't
  const publishedProjects = projects.filter((p) => p.published_at !== null)
  const draftProjects = projects.filter((p) => p.published_at === null)

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex justify-between items-center">
        <div className="flex gap-4">
          <Button onClick={handleNew} disabled={isPending}>
            <Plus className="w-4 h-4 mr-2" />
            New Project
          </Button>
        </div>
      </div>

      {/* Form Modal */}
      {isFormOpen && (
        <Card>
          <CardHeader>
            <CardTitle>
              {editingProject ? 'Edit Project' : 'Create New Project'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ProjectForm
              project={editingProject ?? undefined}
              categories={categories}
              onSuccess={handleFormSuccess}
              onCancel={() => {
                setIsFormOpen(false)
                setEditingProject(null)
              }}
            />
          </CardContent>
        </Card>
      )}

      {/* Published Projects */}
      {publishedProjects.length > 0 && (
        <div>
          <h2 className="text-2xl font-semibold mb-4">Published Projects</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {publishedProjects.map((project) => (
              <div key={project.id} className="relative">
                <ProjectCard project={project} />
                <div className="absolute top-2 right-2 flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleEdit(project)}
                    disabled={isPending}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleUnpublish(project.id)}
                    disabled={isPending}
                  >
                    Unpublish
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(project.id)}
                    disabled={isPending}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Draft Projects */}
      {draftProjects.length > 0 && (
        <div>
          <h2 className="text-2xl font-semibold mb-4">Draft Projects</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {draftProjects.map((project) => (
              <div key={project.id} className="relative">
                <ProjectCard project={project} />
                <div className="absolute top-2 right-2 flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleEdit(project)}
                    disabled={isPending}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="default"
                    onClick={() => handlePublish(project.id)}
                    disabled={isPending}
                  >
                    Publish
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(project.id)}
                    disabled={isPending}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {projects.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground text-lg mb-4">No projects yet.</p>
          <Button onClick={handleNew}>
            <Plus className="w-4 h-4 mr-2" />
            Create Your First Project
          </Button>
        </div>
      )}
    </div>
  )
}
