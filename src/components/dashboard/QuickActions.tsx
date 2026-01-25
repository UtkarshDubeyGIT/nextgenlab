import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Users, FileText, MessageSquare, Settings, Megaphone } from 'lucide-react'
import Link from 'next/link'
import type { UserRole } from '@/utils/roles'

interface QuickActionsProps {
  role: UserRole
}

export function QuickActions({ role }: QuickActionsProps) {
  const adminActions = [
    {
      label: 'Create Project',
      icon: Plus,
      href: '/dashboard/admin/projects',
      description: 'Add a new project',
    },
    {
      label: 'Manage Announcements',
      icon: Megaphone,
      href: '/dashboard/admin/announcements',
      description: 'Create and manage announcements',
    },
    {
      label: 'Manage Users',
      icon: Users,
      href: '/dashboard/admin/roles',
      description: 'Manage user roles',
    },
    {
      label: 'Manage Projects',
      icon: FileText,
      href: '/dashboard/admin/projects',
      description: 'Edit or delete projects',
    },
  ]

  const managerActions = [
    {
      label: 'Create Project',
      icon: Plus,
      href: '/dashboard/admin/projects',
      description: 'Add a new project',
    },
    {
      label: 'Moderate Content',
      icon: MessageSquare,
      href: '/community',
      description: 'Review discussions',
    },
    {
      label: 'Manage Projects',
      icon: FileText,
      href: '/dashboard/admin/projects',
      description: 'Edit projects',
    },
  ]

  const memberActions = [
    {
      label: 'View Projects',
      icon: FileText,
      href: '/projects',
      description: 'Browse all projects',
    },
    {
      label: 'Join Discussion',
      icon: MessageSquare,
      href: '/community',
      description: 'Start a discussion',
    },
  ]

  const actions =
    role === 'admin'
      ? adminActions
      : role === 'manager'
      ? managerActions
      : memberActions

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className={`grid grid-cols-1 md:grid-cols-3 ${role === 'admin' ? 'lg:grid-cols-4' : ''} gap-4`}>
          {actions.map((action) => {
            const Icon = action.icon
            return (
              <Link key={action.label} href={action.href}>
                <Button
                  variant="outline"
                  className="w-full h-auto flex flex-col items-start p-4 hover:bg-muted transition-colors"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className="h-4 w-4" />
                    <span className="font-semibold">{action.label}</span>
                  </div>
                  <p className="text-xs text-muted-foreground text-left">
                    {action.description}
                  </p>
                </Button>
              </Link>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
