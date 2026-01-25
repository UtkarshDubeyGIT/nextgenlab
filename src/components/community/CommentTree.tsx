'use client'

import { CommentItem } from './CommentItem'

interface Comment {
  id: string
  content: string
  vote_score: number
  created_at: string
  created_by: string | null
  replies: Comment[]
  user?: {
    email: string
  } | null
}

interface CommentTreeProps {
  comments: Comment[]
  postId: string
  depth?: number
}

export function CommentTree({ comments, postId, depth = 0 }: CommentTreeProps) {
  return (
    <div className="space-y-6">
      {comments.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          postId={postId}
          depth={depth}
        />
      ))}
    </div>
  )
}
