import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { MessageSquare, FileText, Clock } from 'lucide-react'
import Link from 'next/link'

interface UserActivityProps {
  myProjects?: number
  myDiscussions?: number
  recentActivity?: Array<{
    id: string
    type: 'project' | 'discussion' | 'comment'
    title: string
    date: string
    url: string
  }>
}

export function UserActivity({
  myProjects = 0,
  myDiscussions = 0,
  recentActivity = [],
}: UserActivityProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            My Projects
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold mb-2">{myProjects}</div>
          <Link href="/projects">
            <Button variant="outline" size="sm" className="w-full">
              View All Projects
            </Button>
          </Link>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            My Discussions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold mb-2">{myDiscussions}</div>
          <Link href="/community">
            <Button variant="outline" size="sm" className="w-full">
              View Community
            </Button>
          </Link>
        </CardContent>
      </Card>

      {recentActivity.length > 0 && (
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivity.map((activity) => (
                <Link
                  key={activity.id}
                  href={activity.url}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {activity.type === 'project' && <FileText className="h-4 w-4 text-muted-foreground" />}
                    {activity.type === 'discussion' && <MessageSquare className="h-4 w-4 text-muted-foreground" />}
                    <div>
                      <p className="font-medium">{activity.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(activity.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
