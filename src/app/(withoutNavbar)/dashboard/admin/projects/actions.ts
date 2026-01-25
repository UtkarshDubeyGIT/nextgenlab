'use server'

import { createClient } from '@/utils/supabase/server'
import { requireRole } from '@/utils/roles'
import { revalidatePath } from 'next/cache'

/**
 * Create or update a project
 */
export async function saveProject(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  // Check if user is admin or manager
  const hasAccess = await requireRole(user.id, ['admin', 'manager'])
  if (!hasAccess) {
    return { error: 'Only admins and managers can manage projects' }
  }

  const projectId = formData.get('id') as string | null
  const title = formData.get('title') as string
  const slug = formData.get('slug') as string
  const description = formData.get('description') as string
  const projectType = formData.get('project_type') as string
  const categoryId = formData.get('category_id') as string | null
  const status = formData.get('status') as string
  const tags = formData.get('tags') as string
  const githubUrl = formData.get('github_url') as string | null
  const demoUrl = formData.get('demo_url') as string | null
  const paperUrl = formData.get('paper_url') as string | null
  const documentationUrl = formData.get('documentation_url') as string | null
  const authors = formData.get('authors') as string
  const publicationVenue = formData.get('publication_venue') as string | null
  const publicationYear = formData.get('publication_year') as string | null
  const doi = formData.get('doi') as string | null

  // Parse tags and authors
  const tagsArray = tags
    ? tags.split(',').map((t) => t.trim()).filter(Boolean)
    : []
  const authorsArray = authors
    ? authors.split(',').map((a) => a.trim()).filter(Boolean)
    : []

  // Map 'published'/'draft' to schema status values ('active'/'archived')
  // Use published_at to determine if project is published
  const schemaStatus = status === 'published' || status === 'draft' ? 'active' : status
  
  const projectData: Record<string, unknown> = {
    title,
    slug,
    description: description || null,
    project_type: projectType,
    category_id: categoryId || null,
    status: schemaStatus || 'active',
    tags: tagsArray.length > 0 ? tagsArray : null,
    github_url: githubUrl || null,
    demo_url: demoUrl || null,
    paper_url: paperUrl || null,
    documentation_url: documentationUrl || null,
    authors: authorsArray.length > 0 ? authorsArray : null,
    publication_venue: publicationVenue || null,
    publication_year: publicationYear ? parseInt(publicationYear) : null,
    doi: doi || null,
    updated_by: user.id,
  }

  // Set published_at if status is 'published'
  if (status === 'published') {
    projectData.published_at = new Date().toISOString()
  } else if (status === 'draft') {
    projectData.published_at = null
  }

  if (projectId) {
    // Update existing project
    const { error } = await supabase
      .from('projects')
      .update(projectData)
      .eq('id', projectId)

    if (error) {
      return { error: error.message }
    }
  } else {
    // Create new project
    projectData.created_by = user.id
    const { error } = await supabase.from('projects').insert(projectData)

    if (error) {
      return { error: error.message }
    }
  }

  revalidatePath('/dashboard/admin/projects')
  revalidatePath('/projects')
  return { success: true }
}

/**
 * Delete a project
 */
export async function deleteProject(projectId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const hasAccess = await requireRole(user.id, ['admin', 'manager'])
  if (!hasAccess) {
    return { error: 'Only admins and managers can delete projects' }
  }

  const { error } = await supabase.from('projects').delete().eq('id', projectId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/admin/projects')
  revalidatePath('/projects')
  return { success: true }
}

/**
 * Publish a project
 */
export async function publishProject(projectId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const hasAccess = await requireRole(user.id, ['admin', 'manager'])
  if (!hasAccess) {
    return { error: 'Only admins and managers can publish projects' }
  }

  const { error } = await supabase
    .from('projects')
    .update({
      status: 'active', // Schema uses 'active' for published projects
      published_at: new Date().toISOString(),
      updated_by: user.id,
    })
    .eq('id', projectId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/admin/projects')
  revalidatePath('/projects')
  return { success: true }
}

/**
 * Unpublish a project
 */
export async function unpublishProject(projectId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const hasAccess = await requireRole(user.id, ['admin', 'manager'])
  if (!hasAccess) {
    return { error: 'Only admins and managers can unpublish projects' }
  }

  const { error } = await supabase
    .from('projects')
    .update({
      status: 'active', // Keep as active, but remove published_at to make it a draft
      published_at: null,
      updated_by: user.id,
    })
    .eq('id', projectId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/admin/projects')
  revalidatePath('/projects')
  return { success: true }
}
