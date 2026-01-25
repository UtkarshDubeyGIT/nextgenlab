'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

interface VoteParams {
  targetId: string
  type: 'post' | 'comment'
  voteType: 1 | -1
}

export async function vote({ targetId, type, voteType }: VoteParams) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const tableName = type === 'post' ? 'post_votes' : 'comment_votes'
  const idField = type === 'post' ? 'post_id' : 'comment_id'
  const scoreField = type === 'post' ? 'discussion_posts' : 'discussion_comments'

  // Check if user already voted
  const { data: existingVote } = await supabase
    .from(tableName)
    .select('vote_type')
    .eq(idField, targetId)
    .eq('user_id', user.id)
    .single()

  if (existingVote) {
    if (existingVote.vote_type === voteType) {
      // Remove vote (toggle off)
      const { error: deleteError } = await supabase
        .from(tableName)
        .delete()
        .eq(idField, targetId)
        .eq('user_id', user.id)

      if (deleteError) {
        return { error: deleteError.message }
      }

      // Recalculate score
      const { data: votes } = await supabase
        .from(tableName)
        .select('vote_type')
        .eq(idField, targetId)

      const newScore = votes?.reduce((sum, v) => sum + v.vote_type, 0) || 0

      await supabase
        .from(scoreField)
        .update({ vote_score: newScore })
        .eq('id', targetId)

      revalidatePath('/community')
      return { voteScore: newScore, userVote: null }
    } else {
      // Update vote
      const { error: updateError } = await supabase
        .from(tableName)
        .update({ vote_type: voteType })
        .eq(idField, targetId)
        .eq('user_id', user.id)

      if (updateError) {
        return { error: updateError.message }
      }
    }
  } else {
    // Create new vote
    const { error: insertError } = await supabase.from(tableName).insert({
      [idField]: targetId,
      user_id: user.id,
      vote_type: voteType,
    })

    if (insertError) {
      return { error: insertError.message }
    }
  }

  // Recalculate score
  const { data: votes } = await supabase
    .from(tableName)
    .select('vote_type')
    .eq(idField, targetId)

  const newScore = votes?.reduce((sum, v) => sum + v.vote_type, 0) || 0

  await supabase
    .from(scoreField)
    .update({ vote_score: newScore })
    .eq('id', targetId)

  revalidatePath('/community')
  return { voteScore: newScore, userVote: voteType }
}
