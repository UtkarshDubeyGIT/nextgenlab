'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { createComment } from '@/app/api/community/comments/actions'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

interface CommentFormProps {
  postId: string
  parentCommentId?: string
  onSuccess?: () => void
}

export function CommentForm({ postId, parentCommentId, onSuccess }: CommentFormProps) {
  const [content, setContent] = useState('')
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!content.trim()) {
      toast.error('Comment cannot be empty')
      return
    }

    startTransition(async () => {
      const result = await createComment({
        postId,
        parentCommentId,
        content: content.trim(),
      })

      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success('Comment posted successfully')
        setContent('')
        if (onSuccess) {
          onSuccess()
        } else {
          router.refresh()
        }
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="comment-content">Your Comment</Label>
        <textarea
          id="comment-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={4}
          required
          disabled={isPending}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          placeholder={parentCommentId ? 'Write a reply...' : 'Write a comment...'}
        />
      </div>
      <div className="flex justify-end gap-2">
        {onSuccess && (
          <Button
            type="button"
            variant="outline"
            onClick={onSuccess}
            disabled={isPending}
          >
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isPending || !content.trim()}>
          {isPending ? 'Posting...' : parentCommentId ? 'Reply' : 'Post Comment'}
        </Button>
      </div>
    </form>
  )
}
