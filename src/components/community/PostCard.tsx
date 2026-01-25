import Link from 'next/link'
import { Card, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { VoteButtons } from './VoteButtons'
import { MessageSquare, Calendar } from 'lucide-react'

interface Post {
  id: string
  title: string
  content: string
  vote_score: number
  comment_count: number
  created_at: string
  created_by: string | null
  category?: {
    id: string
    name: string
    slug: string
  } | null
  project?: {
    id: string
    title: string
    slug: string
  } | null
  is_pinned?: boolean
}

interface PostCardProps {
  post: Post
}

export function PostCard({ post }: PostCardProps) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start gap-4">
          <VoteButtons
            postId={post.id}
            initialScore={post.vote_score}
            type="post"
          />
          <div className="flex-1">
            <div className="flex items-start justify-between gap-2 mb-2">
              <Link href={`/community/${post.id}`}>
                <h3 className="text-xl font-semibold hover:text-primary transition-colors">
                  {post.is_pinned && (
                    <Badge variant="default" className="mr-2">Pinned</Badge>
                  )}
                  {post.title}
                </h3>
              </Link>
            </div>
            <p className="text-muted-foreground line-clamp-2 mb-3">
              {post.content}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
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
          </div>
        </div>
      </CardHeader>
    </Card>
  )
}
