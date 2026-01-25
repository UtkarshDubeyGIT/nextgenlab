'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

interface CreatePostParams {
  title: string
  content: string
  categoryId?: string | null
  projectId?: string | null
}

export async function createPost({
  title,
  content,
  categoryId,
  projectId,
}: CreatePostParams) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  // Create post
  const { data: post, error } = await supabase
    .from('discussion_posts')
    .insert({
      title,
      content,
      category_id: categoryId || null,
      project_id: projectId || null,
      created_by: user.id,
      vote_score: 0,
      comment_count: 0,
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/community')
  return { success: true, postId: post.id }
}
