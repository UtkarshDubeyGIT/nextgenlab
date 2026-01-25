import { createClient } from '@/utils/supabase/server'
import { requireServerRole } from '@/utils/server-role-check'
import { ProjectManagementClient } from './ProjectManagementClient'

export default async function AdminProjectsPage() {
  // ✅ Server-side role check - only admin/manager can access
  await requireServerRole(['admin', 'manager'])

  const supabase = await createClient()

  // Fetch all projects (published + drafts)
  const { data: projects, error } = await supabase
    .from('projects')
    .select(`
      *,
      category:categories(id, name, slug)
    `)
    .order('created_at', { ascending: false })

  // Fetch categories for the form
  const { data: categories } = await supabase
    .from('categories')
    .select('id, name, slug')
    .order('name')

  if (error) {
    console.error('Error fetching projects:', error)
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Project Management</h1>
        <p className="text-muted-foreground">
          Create, edit, and manage projects. Only admins and managers can access this page.
        </p>
      </div>
      <ProjectManagementClient
        initialProjects={projects || []}
        categories={categories || []}
      />
    </div>
  )
}
