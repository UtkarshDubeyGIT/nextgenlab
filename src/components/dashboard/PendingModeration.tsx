import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { AlertCircle, MessageSquare } from 'lucide-react'
import Link from 'next/link'

interface PendingModerationProps {
  pendingProjects?: number
  pendingDiscussions?: number
}

export function PendingModeration({
  pendingProjects = 0,
  pendingDiscussions = 0,
}: PendingModerationProps) {
  const totalPending = pendingProjects + pendingDiscussions

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            Pending Moderation
          </CardTitle>
          {totalPending > 0 && (
            <Badge variant="destructive">{totalPending}</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {totalPending > 0 ? (
          <div className="space-y-4">
            {pendingProjects > 0 && (
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                  <span>{pendingProjects} projects need review</span>
                </div>
                <Link href="/dashboard/admin/projects">
                  <Button variant="outline" size="sm">
                    Review
                  </Button>
                </Link>
              </div>
            )}
            {pendingDiscussions > 0 && (
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                  <span>{pendingDiscussions} discussions need moderation</span>
                </div>
                <Link href="/community">
                  <Button variant="outline" size="sm">
                    Moderate
                  </Button>
                </Link>
              </div>
            )}
          </div>
        ) : (
          <p className="text-muted-foreground text-center py-4">
            No pending items. All clear! ✅
          </p>
        )}
      </CardContent>
    </Card>
  )
}
