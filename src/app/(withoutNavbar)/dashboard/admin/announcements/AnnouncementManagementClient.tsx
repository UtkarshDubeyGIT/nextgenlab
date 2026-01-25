'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AnnouncementForm } from '@/components/admin/AnnouncementForm'
import { Plus, Edit, Trash2, Pin, PinOff } from 'lucide-react'
import { deleteAnnouncement, togglePinAnnouncement } from './actions'
import { toast } from 'sonner'
import type { Announcement } from '@/utils/types'

interface AnnouncementManagementClientProps {
  initialAnnouncements: Announcement[]
}

export function AnnouncementManagementClient({
  initialAnnouncements,
}: AnnouncementManagementClientProps) {
  const [announcements, setAnnouncements] = useState(initialAnnouncements)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null)
  const [isPending, startTransition] = useTransition()

  const handleDelete = (announcementId: string) => {
    if (!confirm('Are you sure you want to delete this announcement?')) {
      return
    }

    startTransition(async () => {
      const result = await deleteAnnouncement(announcementId)
      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success('Announcement deleted successfully')
        setAnnouncements(announcements.filter((a) => a.id !== announcementId))
      }
    })
  }

  const handleTogglePin = (announcementId: string) => {
    startTransition(async () => {
      const result = await togglePinAnnouncement(announcementId)
      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success('Announcement pin status updated')
        setAnnouncements(
          announcements.map((a) =>
            a.id === announcementId ? { ...a, is_pinned: !a.is_pinned } : a
          )
        )
      }
    })
  }

  const handleFormSuccess = () => {
    setIsFormOpen(false)
    setEditingAnnouncement(null)
    // Refresh announcements list
    window.location.reload()
  }

  const handleEdit = (announcement: Announcement) => {
    setEditingAnnouncement(announcement)
    setIsFormOpen(true)
  }

  const handleNew = () => {
    setEditingAnnouncement(null)
    setIsFormOpen(true)
  }

  // Sort: pinned first, then by date
  const sortedAnnouncements = [...announcements].sort((a, b) => {
    if (a.is_pinned && !b.is_pinned) return -1
    if (!a.is_pinned && b.is_pinned) return 1
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  })

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex justify-between items-center">
        <div className="flex gap-4">
          <Button onClick={handleNew} disabled={isPending}>
            <Plus className="w-4 h-4 mr-2" />
            New Announcement
          </Button>
        </div>
      </div>

      {/* Form Modal */}
      {isFormOpen && (
        <Card>
          <CardHeader>
            <CardTitle>
              {editingAnnouncement ? 'Edit Announcement' : 'Create New Announcement'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AnnouncementForm
              announcement={editingAnnouncement ?? undefined}
              onSuccess={handleFormSuccess}
              onCancel={() => {
                setIsFormOpen(false)
                setEditingAnnouncement(null)
              }}
            />
          </CardContent>
        </Card>
      )}

      {/* Announcements List */}
      {sortedAnnouncements.length > 0 && (
        <div>
          <h2 className="text-2xl font-semibold mb-4">All Announcements</h2>
          <div className="space-y-4">
            {sortedAnnouncements.map((announcement) => (
              <Card key={announcement.id} className={announcement.is_pinned ? 'border-primary' : ''}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {announcement.is_pinned && (
                          <Pin className="w-4 h-4 text-primary" />
                        )}
                        <CardTitle className="text-lg">{announcement.title}</CardTitle>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {new Date(announcement.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                        {announcement.expires_at && (
                          <span className="ml-2">
                            • Expires: {new Date(announcement.expires_at).toLocaleDateString()}
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant={announcement.is_pinned ? 'default' : 'outline'}
                        onClick={() => handleTogglePin(announcement.id)}
                        disabled={isPending}
                        title={announcement.is_pinned ? 'Unpin' : 'Pin'}
                      >
                        {announcement.is_pinned ? (
                          <PinOff className="w-4 h-4" />
                        ) : (
                          <Pin className="w-4 h-4" />
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleEdit(announcement)}
                        disabled={isPending}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(announcement.id)}
                        disabled={isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <p className="whitespace-pre-wrap">{announcement.content}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {announcements.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground text-lg mb-4">No announcements yet.</p>
          <Button onClick={handleNew}>
            <Plus className="w-4 h-4 mr-2" />
            Create Your First Announcement
          </Button>
        </div>
      )}
    </div>
  )
}
