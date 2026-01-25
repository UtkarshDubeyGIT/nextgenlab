'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { saveProject } from '@/app/(withoutNavbar)/dashboard/admin/projects/actions'
import { toast } from 'sonner'

interface Project {
  id: string
  title: string
  slug: string
  description: string | null
  project_type: string
  status: string
  category_id: string | null
  tags?: string[]
  github_url?: string | null
  demo_url?: string | null
  paper_url?: string | null
  documentation_url?: string | null
  authors?: string[]
  publication_venue?: string | null
  publication_year?: number | null
  doi?: string | null
}

interface Category {
  id: string
  name: string
  slug: string
}

interface ProjectFormProps {
  project?: Project | null
  categories: Category[]
  onSuccess: () => void
  onCancel: () => void
}

export function ProjectForm({
  project,
  categories,
  onSuccess,
  onCancel,
}: ProjectFormProps) {
  const [isPending, startTransition] = useTransition()
  const [title, setTitle] = useState(project?.title || '')
  const [slug, setSlug] = useState(project?.slug || '')
  const [description, setDescription] = useState(project?.description || '')
  const [projectType, setProjectType] = useState(project?.project_type || 'research_paper')
  const [categoryId, setCategoryId] = useState(project?.category_id || '')
  const [status, setStatus] = useState(project?.status || 'draft')
  const [tags, setTags] = useState(project?.tags?.join(', ') || '')
  const [githubUrl, setGithubUrl] = useState(project?.github_url || '')
  const [demoUrl, setDemoUrl] = useState(project?.demo_url || '')
  const [paperUrl, setPaperUrl] = useState(project?.paper_url || '')
  const [documentationUrl, setDocumentationUrl] = useState(project?.documentation_url || '')
  const [authors, setAuthors] = useState(project?.authors?.join(', ') || '')
  const [publicationVenue, setPublicationVenue] = useState(project?.publication_venue || '')
  const [publicationYear, setPublicationYear] = useState(project?.publication_year?.toString() || '')
  const [doi, setDoi] = useState(project?.doi || '')

  // Auto-generate slug from title
  const handleTitleChange = (value: string) => {
    setTitle(value)
    if (!project) {
      // Only auto-generate slug for new projects
      const generatedSlug = value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
      setSlug(generatedSlug)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    startTransition(async () => {
      const formData = new FormData()
      if (project?.id) formData.append('id', project.id)
      formData.append('title', title)
      formData.append('slug', slug)
      formData.append('description', description)
      formData.append('project_type', projectType)
      formData.append('category_id', categoryId)
      formData.append('status', status)
      formData.append('tags', tags)
      formData.append('github_url', githubUrl)
      formData.append('demo_url', demoUrl)
      formData.append('paper_url', paperUrl)
      formData.append('documentation_url', documentationUrl)
      formData.append('authors', authors)
      formData.append('publication_venue', publicationVenue)
      formData.append('publication_year', publicationYear)
      formData.append('doi', doi)

      const result = await saveProject(formData)
      
      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success(project ? 'Project updated successfully' : 'Project created successfully')
        onSuccess()
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold mb-2">Basic Information</h3>
        
        <div className="space-y-2">
          <Label htmlFor="title">Title *</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            required
            disabled={isPending}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="slug">Slug *</Label>
          <Input
            id="slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            required
            disabled={isPending}
            placeholder="project-slug"
          />
          <p className="text-sm text-muted-foreground">
            URL-friendly identifier (auto-generated from title)
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            disabled={isPending}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="project_type">Project Type *</Label>
            <select
              id="project_type"
              value={projectType}
              onChange={(e) => setProjectType(e.target.value)}
              required
              disabled={isPending}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="research_paper">Research Paper</option>
              <option value="software">Software</option>
              <option value="dataset">Dataset</option>
              <option value="experiment">Experiment</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="category_id">Category</Label>
            <select
              id="category_id"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              disabled={isPending}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">No Category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            disabled={isPending}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="tags">Tags (comma-separated)</Label>
          <Input
            id="tags"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            disabled={isPending}
            placeholder="machine learning, AI, research"
          />
        </div>
      </div>

      {/* Links */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold mb-2">Links</h3>
        
        <div className="space-y-2">
          <Label htmlFor="github_url">GitHub URL</Label>
          <Input
            id="github_url"
            type="url"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            disabled={isPending}
            placeholder="https://github.com/..."
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="demo_url">Demo URL</Label>
          <Input
            id="demo_url"
            type="url"
            value={demoUrl}
            onChange={(e) => setDemoUrl(e.target.value)}
            disabled={isPending}
            placeholder="https://demo.example.com"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="paper_url">Paper URL</Label>
          <Input
            id="paper_url"
            type="url"
            value={paperUrl}
            onChange={(e) => setPaperUrl(e.target.value)}
            disabled={isPending}
            placeholder="https://arxiv.org/abs/..."
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="documentation_url">Documentation URL</Label>
          <Input
            id="documentation_url"
            type="url"
            value={documentationUrl}
            onChange={(e) => setDocumentationUrl(e.target.value)}
            disabled={isPending}
            placeholder="https://docs.example.com"
          />
        </div>
      </div>

      {/* Authors & Publication */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold mb-2">Authors & Publication</h3>
        
        <div className="space-y-2">
          <Label htmlFor="authors">Authors (comma-separated)</Label>
          <Input
            id="authors"
            value={authors}
            onChange={(e) => setAuthors(e.target.value)}
            disabled={isPending}
            placeholder="Dr. Jane Smith, Prof. John Doe"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="publication_venue">Publication Venue</Label>
            <Input
              id="publication_venue"
              value={publicationVenue}
              onChange={(e) => setPublicationVenue(e.target.value)}
              disabled={isPending}
              placeholder="Nature, IEEE, etc."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="publication_year">Publication Year</Label>
            <Input
              id="publication_year"
              type="number"
              value={publicationYear}
              onChange={(e) => setPublicationYear(e.target.value)}
              disabled={isPending}
              placeholder="2024"
              min="1900"
              max={new Date().getFullYear() + 1}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="doi">DOI</Label>
          <Input
            id="doi"
            value={doi}
            onChange={(e) => setDoi(e.target.value)}
            disabled={isPending}
            placeholder="10.1038/s41534-024-00123-4"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-4 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
          Cancel
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Saving...' : project ? 'Update Project' : 'Create Project'}
        </Button>
      </div>
    </form>
  )
}
