'use client'

import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Home, LogOut } from 'lucide-react'
import { useRouter } from 'next/navigation'

export function DashboardHeader() {
  const router = useRouter()

  async function handleLogout() {
    const response = await fetch('/api/auth/signout', {
      method: 'POST',
    })
    if (response.ok) {
      router.push('/login')
      router.refresh()
    }
  }

  return (
    <div className="flex items-center justify-between mb-6">
      <Link href="/">
        <Button variant="outline" size="sm">
          <Home className="w-4 h-4 mr-2" />
          Return Home
        </Button>
      </Link>
      <Button variant="outline" size="sm" onClick={handleLogout}>
        <LogOut className="w-4 h-4 mr-2" />
        Logout
      </Button>
    </div>
  )
}
