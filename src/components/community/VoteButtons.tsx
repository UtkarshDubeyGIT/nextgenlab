'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { ArrowUp, ArrowDown } from 'lucide-react'
import { vote } from '@/app/api/community/vote/actions'
import { toast } from 'sonner'

interface VoteButtonsProps {
  postId?: string
  commentId?: string
  initialScore: number
  type: 'post' | 'comment'
  initialUserVote?: number | null
}

export function VoteButtons({
  postId,
  commentId,
  initialScore,
  type,
  initialUserVote,
}: VoteButtonsProps) {
  const [score, setScore] = useState(initialScore)
  const [userVote, setUserVote] = useState<number | null>(initialUserVote || null)
  const [isPending, startTransition] = useTransition()

  const handleVote = (voteType: 1 | -1) => {
    startTransition(async () => {
      const targetId = postId || commentId
      if (!targetId) return

      const result = await vote({
        targetId,
        type: type === 'post' ? 'post' : 'comment',
        voteType,
      })

      if (result.error) {
        toast.error(result.error)
      } else {
        setScore(result.voteScore || 0)
        setUserVote(result.userVote || null)
      }
    })
  }

  const handleUpvote = () => {
    if (userVote === 1) {
      // Remove vote
      handleVote(-1)
    } else {
      // Upvote
      handleVote(1)
    }
  }

  const handleDownvote = () => {
    if (userVote === -1) {
      // Remove vote
      handleVote(1)
    } else {
      // Downvote
      handleVote(-1)
    }
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <Button
        variant="ghost"
        size="sm"
        className={`h-8 w-8 p-0 ${
          userVote === 1 ? 'text-orange-500' : 'text-muted-foreground'
        }`}
        onClick={handleUpvote}
        disabled={isPending}
      >
        <ArrowUp className="h-4 w-4" />
      </Button>
      <span className="text-sm font-medium min-w-[2rem] text-center">
        {score}
      </span>
      <Button
        variant="ghost"
        size="sm"
        className={`h-8 w-8 p-0 ${
          userVote === -1 ? 'text-blue-500' : 'text-muted-foreground'
        }`}
        onClick={handleDownvote}
        disabled={isPending}
      >
        <ArrowDown className="h-4 w-4" />
      </Button>
    </div>
  )
}
