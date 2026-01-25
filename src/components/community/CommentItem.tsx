'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { VoteButtons } from './VoteButtons'
import { CommentForm } from './CommentForm'
import { Button } from '@/components/ui/button'
import { Reply, Calendar } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { useEffect } from 'react'
import { CommentTree } from './CommentTree'

interface Comment {
  id: string
  content: string
  vote_score: number
  created_at: string
  created_by: string | null
  replies: Comment[]
}

interface CommentItemProps {
  comment: Comment
  postId: string
  depth: number
}

export function CommentItem({ comment, postId, depth }: CommentItemProps) {
  const [showReplyForm, setShowReplyForm] = useState(false)
  const [userVote, setUserVote] = useState<number | null>(null)

  useEffect(() => {
    async function fetchUserVote() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        const { data: voteData } = await supabase
          .from('comment_votes')
          .select('vote_type')
          .eq('comment_id', comment.id)
          .eq('user_id', user.id)
          .single()
        
        setUserVote(voteData?.vote_type || null)
      }
    }
    
    fetchUserVote()
  }, [comment.id])

  const maxDepth = 5
  const canReply = depth < maxDepth

  return (
    <div className={depth > 0 ? 'ml-8 border-l-2 border-muted pl-4' : ''}>
      <Card>
        <CardContent className="pt-4 pb-4">
          <div className="flex items-start gap-4">
            <VoteButtons
              commentId={comment.id}
              initialScore={comment.vote_score}
              type="comment"
              initialUserVote={userVote}
            />
            <div className="flex-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                <span>{comment.created_by ? `User ${comment.created_by.slice(0, 8)}...` : 'Anonymous'}</span>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  <span>{new Date(comment.created_at).toLocaleDateString()}</span>
                </div>
              </div>
              <p className="whitespace-pre-wrap mb-4">{comment.content}</p>
              {canReply && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowReplyForm(!showReplyForm)}
                >
                  <Reply className="w-4 h-4 mr-1" />
                  Reply
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {showReplyForm && (
        <div className="mt-6 ml-8">
          <CommentForm
            postId={postId}
            parentCommentId={comment.id}
            onSuccess={() => setShowReplyForm(false)}
          />
        </div>
      )}

      {comment.replies && comment.replies.length > 0 && (
        <div className="mt-6">
          <CommentTree comments={comment.replies} postId={postId} depth={depth + 1} />
        </div>
      )}
    </div>
  )
}
