'use server'

import { createClient } from '@/utils/supabase/server'
import { requireRole } from '@/utils/roles'
import { revalidatePath } from 'next/cache'

/**
 * Create or update an announcement
 */
export async function saveAnnouncement(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  // Check if user is admin
  const hasAccess = await requireRole(user.id, ['admin'])
  if (!hasAccess) {
    return { error: 'Only admins can manage announcements' }
  }

  const announcementId = formData.get('id') as string | null
  const title = formData.get('title') as string
  const content = formData.get('content') as string
  const isPinned = formData.get('is_pinned') === 'true'
  const expiresAt = formData.get('expires_at') as string | null

  if (!title || !content) {
    return { error: 'Title and content are required' }
  }

  const announcementData: Record<string, unknown> = {
    title,
    content,
    is_pinned: isPinned,
    expires_at: expiresAt || null,
  }

  if (announcementId) {
    // Update existing announcement
    const { error } = await supabase
      .from('announcements')
      .update(announcementData)
      .eq('id', announcementId)

    if (error) {
      return { error: error.message }
    }
  } else {
    // Create new announcement
    announcementData.created_by = user.id
    const { error } = await supabase.from('announcements').insert(announcementData)

    if (error) {
      return { error: error.message }
    }
  }

  revalidatePath('/dashboard/admin/announcements')
  revalidatePath('/dashboard')
  return { success: true }
}

/**
 * Delete an announcement
 */
export async function deleteAnnouncement(announcementId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const hasAccess = await requireRole(user.id, ['admin'])
  if (!hasAccess) {
    return { error: 'Only admins can delete announcements' }
  }

  const { error } = await supabase
    .from('announcements')
    .delete()
    .eq('id', announcementId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/admin/announcements')
  revalidatePath('/dashboard')
  return { success: true }
}

/**
 * Toggle pin status of an announcement
 */
export async function togglePinAnnouncement(announcementId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const hasAccess = await requireRole(user.id, ['admin'])
  if (!hasAccess) {
    return { error: 'Only admins can pin/unpin announcements' }
  }

  // Get current pin status
  const { data: announcement, error: fetchError } = await supabase
    .from('announcements')
    .select('is_pinned')
    .eq('id', announcementId)
    .single()

  if (fetchError || !announcement) {
    return { error: 'Announcement not found' }
  }

  const { error } = await supabase
    .from('announcements')
    .update({ is_pinned: !announcement.is_pinned })
    .eq('id', announcementId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/admin/announcements')
  revalidatePath('/dashboard')
  return { success: true }
}
