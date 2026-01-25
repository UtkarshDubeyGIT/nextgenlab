'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, X } from 'lucide-react'
import { toast } from 'sonner'

interface ProjectUpdatesClientProps {
  projectId: string
  projectSlug: string
}

export function ProjectUpdatesClient({ projectId: _projectId, projectSlug: _projectSlug }: ProjectUpdatesClientProps) {
  // projectId and projectSlug are part of the interface but not currently used
  void _projectId;
  void _projectSlug;
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [isPending] = useTransition()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // TODO: Implement actual update creation when project_updates table is added
    // For now, this is a placeholder
    toast.info('Project updates feature coming soon! This will require adding a project_updates table to the database.')
    
    setTitle('')
    setContent('')
    setIsFormOpen(false)
  }

  if (!isFormOpen) {
    return (
      <Button onClick={() => setIsFormOpen(true)}>
        <Plus className="w-4 h-4 mr-2" />
        Add Update
      </Button>
    )
  }

  return (
    <Card className="fixed inset-4 z-50 max-w-2xl mx-auto max-h-[90vh] overflow-y-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Add Project Update</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setIsFormOpen(false)
              setTitle('')
              setContent('')
            }}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="update-title">Title</Label>
            <Input
              id="update-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              disabled={isPending}
            />
          </div>
          <div>
            <Label htmlFor="update-content">Content</Label>
            <textarea
              id="update-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={8}
              required
              disabled={isPending}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsFormOpen(false)
                setTitle('')
                setContent('')
              }}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Publishing...' : 'Publish Update'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
