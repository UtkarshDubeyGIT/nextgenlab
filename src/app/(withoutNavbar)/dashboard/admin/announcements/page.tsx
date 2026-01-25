import { createClient } from '@/utils/supabase/server'
import { requireServerRole } from '@/utils/server-role-check'
import { AnnouncementManagementClient } from './AnnouncementManagementClient'

export default async function AdminAnnouncementsPage() {
  // ✅ Server-side role check - only admin can access
  await requireServerRole(['admin'])

  const supabase = await createClient()

  // Fetch all announcements
  const { data: announcements, error } = await supabase
    .from('announcements')
    .select('*')
    .order('is_pinned', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching announcements:', error)
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Announcement Management</h1>
        <p className="text-muted-foreground">
          Create, edit, and manage announcements. Only admins can access this page.
        </p>
      </div>
      <AnnouncementManagementClient
        initialAnnouncements={announcements || []}
      />
    </div>
  )
}
