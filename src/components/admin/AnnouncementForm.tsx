'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { saveAnnouncement } from '@/app/(withoutNavbar)/dashboard/admin/announcements/actions'
import { toast } from 'sonner'
import type { Announcement } from '@/utils/types'

interface AnnouncementFormProps {
  announcement?: Announcement | null
  onSuccess: () => void
  onCancel: () => void
}

export function AnnouncementForm({
  announcement,
  onSuccess,
  onCancel,
}: AnnouncementFormProps) {
  const [title, setTitle] = useState(announcement?.title || '')
  const [content, setContent] = useState(announcement?.content || '')
  const [isPinned, setIsPinned] = useState(announcement?.is_pinned || false)
  const [expiresAt, setExpiresAt] = useState(
    announcement?.expires_at
      ? new Date(announcement.expires_at).toISOString().slice(0, 16)
      : ''
  )
  const [isPending, startTransition] = useTransition()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!title.trim() || !content.trim()) {
      toast.error('Title and content are required')
      return
    }

    startTransition(async () => {
      const formData = new FormData()
      if (announcement?.id) {
        formData.append('id', announcement.id)
      }
      formData.append('title', title)
      formData.append('content', content)
      formData.append('is_pinned', isPinned.toString())
      if (expiresAt) {
        formData.append('expires_at', new Date(expiresAt).toISOString())
      }

      const result = await saveAnnouncement(formData)

      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success(
          announcement ? 'Announcement updated successfully' : 'Announcement created successfully'
        )
        onSuccess()
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          disabled={isPending}
          placeholder="Enter announcement title"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="content">Content *</Label>
        <textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={8}
          required
          disabled={isPending}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          placeholder="Enter announcement content (supports line breaks)"
        />
        <p className="text-sm text-muted-foreground">
          You can use line breaks to format your announcement.
        </p>
      </div>

      <div className="flex items-center space-x-2">
        <Checkbox
          id="is_pinned"
          checked={isPinned}
          onCheckedChange={(checked) => setIsPinned(checked === true)}
          disabled={isPending}
        />
        <Label
          htmlFor="is_pinned"
          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
        >
          Pin this announcement (show at the top)
        </Label>
      </div>

      <div className="space-y-2">
        <Label htmlFor="expires_at">Expiration Date (Optional)</Label>
        <Input
          id="expires_at"
          type="datetime-local"
          value={expiresAt}
          onChange={(e) => setExpiresAt(e.target.value)}
          disabled={isPending}
        />
        <p className="text-sm text-muted-foreground">
          Leave empty if the announcement should not expire.
        </p>
      </div>

      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
          Cancel
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending
            ? 'Saving...'
            : announcement
              ? 'Update Announcement'
              : 'Create Announcement'}
        </Button>
      </div>
    </form>
  )
}
