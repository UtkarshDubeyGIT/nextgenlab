'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

interface CreateCommentParams {
  postId: string
  parentCommentId?: string
  content: string
}

export async function createComment({
  postId,
  parentCommentId,
  content,
}: CreateCommentParams) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  // Create comment
  const { data: comment, error } = await supabase
    .from('discussion_comments')
    .insert({
      post_id: postId,
      parent_comment_id: parentCommentId || null,
      content,
      created_by: user.id,
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  // Update comment count on post
  const { data: post } = await supabase
    .from('discussion_posts')
    .select('comment_count')
    .eq('id', postId)
    .single()

  const newCount = (post?.comment_count || 0) + 1

  await supabase
    .from('discussion_posts')
    .update({ comment_count: newCount })
    .eq('id', postId)

  revalidatePath(`/community/${postId}`)
  revalidatePath('/community')
  return { success: true, comment }
}
