import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { VoteButtons } from '@/components/community/VoteButtons'
import { CommentTree } from '@/components/community/CommentTree'
import { CommentForm } from '@/components/community/CommentForm'
import { ArrowLeft, Calendar, MessageSquare } from 'lucide-react'
import Link from 'next/link'
import { getCurrentUserRole } from '@/utils/roles'

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ postId: string }>
}) {
  const { postId } = await params
  const supabase = await createClient()
  const userRole = await getCurrentUserRole()
  const { data: { user } } = await supabase.auth.getUser()

  // Fetch post
  const { data: post, error } = await supabase
    .from('discussion_posts')
    .select(`
      *,
      category:categories(id, name, slug),
      project:projects(id, title, slug)
    `)
    .eq('id', postId)
    .single()

  if (error || !post) {
    notFound()
  }

  // Fetch comments with nested structure
  // Note: We can't directly join auth.users, so we'll fetch user emails separately if needed
  const { data: comments } = await supabase
    .from('discussion_comments')
    .select('*')
    .eq('post_id', postId)
    .order('created_at', { ascending: true })

  // Build comment tree
  interface CommentWithReplies {
    id: string
    content: string
    vote_score: number
    created_at: string
    created_by: string | null
    replies: CommentWithReplies[]
    [key: string]: unknown
  }
  
  const commentMap = new Map<string, CommentWithReplies>()
  const rootComments: CommentWithReplies[] = []

  comments?.forEach((comment) => {
    commentMap.set(comment.id, { ...comment, replies: [] } as CommentWithReplies)
  })

  comments?.forEach((comment) => {
    if (comment.parent_comment_id) {
      const parent = commentMap.get(comment.parent_comment_id)
      const child = commentMap.get(comment.id)
      if (parent && child) {
        parent.replies.push(child)
      }
    } else {
      const rootComment = commentMap.get(comment.id)
      if (rootComment) {
        rootComments.push(rootComment)
      }
    }
  })

  // Check user's vote on post
  let userVote: number | null = null
  if (user) {
    const { data: voteData } = await supabase
      .from('post_votes')
      .select('vote_type')
      .eq('post_id', postId)
      .eq('user_id', user.id)
      .single()

    userVote = voteData?.vote_type || null
  }

  const canComment = userRole !== null

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Back Button */}
        <Link href="/community">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Community
          </Button>
        </Link>

        {/* Post */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start gap-4">
              <VoteButtons
                postId={post.id}
                initialScore={post.vote_score}
                type="post"
                initialUserVote={userVote}
              />
              <div className="flex-1">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h1 className="text-3xl font-bold">{post.title}</h1>
                  {post.is_pinned && (
                    <Badge variant="default">Pinned</Badge>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(post.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MessageSquare className="w-4 h-4" />
                    <span>{post.comment_count || 0} comments</span>
                  </div>
                  {post.category && (
                    <Badge variant="secondary">{post.category.name}</Badge>
                  )}
                  {post.project && (
                    <Link href={`/projects/${post.project.slug}`}>
                      <Badge variant="outline" className="hover:bg-muted">
                        {post.project.title}
                      </Badge>
                    </Link>
                  )}
                </div>
                <div className="prose dark:prose-invert max-w-none">
                  <p className="whitespace-pre-wrap">{post.content}</p>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Comment Form */}
        {canComment && (
          <Card className="mb-8">
            <CardHeader>
              <h2 className="text-xl font-semibold">Add a Comment</h2>
            </CardHeader>
            <CardContent>
              <CommentForm postId={post.id} />
            </CardContent>
          </Card>
        )}

        {/* Comments */}
        <div>
          <h2 className="text-2xl font-semibold mb-6">
            Comments ({post.comment_count || 0})
          </h2>
          {rootComments.length > 0 ? (
            <CommentTree comments={rootComments} postId={post.id} />
          ) : (
            <Card>
              <CardContent className="pt-6">
                <p className="text-muted-foreground text-center py-8">
                  No comments yet. {canComment && 'Be the first to comment!'}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
