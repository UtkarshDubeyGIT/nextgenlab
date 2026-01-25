/**
 * Type definitions for the Research Organization Template
 * 
 * These types correspond to the Supabase database schema.
 */

import { UserRole } from './roles'

// ============================================================================
// User & Authentication Types
// ============================================================================

export interface User {
  id: string
  email: string
  created_at: string
}

export interface UserRoleRecord {
  user_id: string
  role: UserRole
  created_at: string
}

// ============================================================================
// Category Types
// ============================================================================

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  icon: string | null
  color: string | null
  created_at: string
}

// ============================================================================
// Project Types
// ============================================================================

export type ProjectStatus = 'active' | 'completed' | 'archived'
export type ProjectType = 'research_paper' | 'software' | 'experiment' | 'dataset' | 'other'

export interface Project {
  id: string
  title: string
  slug: string
  description: string | null
  project_type: string | null
  status: ProjectStatus
  tags: string[] | null
  category_id: string | null
  thumbnail_url: string | null
  images: string[] | null
  github_url: string | null
  demo_url: string | null
  paper_url: string | null
  documentation_url: string | null
  authors: string[] | null
  publication_venue: string | null
  publication_year: number | null
  doi: string | null
  view_count: number
  discussion_count: number
  created_by: string | null
  updated_by: string | null
  created_at: string
  updated_at: string
  published_at: string | null
  // Relations
  category?: Category | null
  created_by_user?: User | null
}

export interface ProjectCollaborator {
  project_id: string
  user_id: string
  role: string | null
  added_at: string
}

// ============================================================================
// Discussion Types
// ============================================================================

export interface DiscussionPost {
  id: string
  title: string
  content: string
  category_id: string | null
  project_id: string | null
  comment_count: number
  vote_score: number
  is_pinned: boolean
  is_locked: boolean
  created_by: string | null
  edited_at: string | null
  created_at: string
  updated_at: string
  // Relations
  category?: Category | null
  project?: {
    id: string
    title: string
    slug: string
  } | null
  created_by_user?: User | null
}

export interface DiscussionComment {
  id: string
  post_id: string
  parent_comment_id: string | null
  content: string
  vote_score: number
  created_by: string | null
  edited_at: string | null
  created_at: string
  updated_at: string
  // Relations
  replies?: DiscussionComment[]
  created_by_user?: User | null
}

// ============================================================================
// Voting Types
// ============================================================================

export type VoteType = -1 | 1 // -1 for downvote, 1 for upvote

export interface PostVote {
  post_id: string
  user_id: string
  vote_type: VoteType
  created_at: string
}

export interface CommentVote {
  comment_id: string
  user_id: string
  vote_type: VoteType
  created_at: string
}

// ============================================================================
// Announcement Types
// ============================================================================

export interface Announcement {
  id: string
  title: string
  content: string
  is_pinned: boolean
  created_by: string | null
  created_at: string
  updated_at: string
  expires_at: string | null
  // Relations
  created_by_user?: User | null
}

// ============================================================================
// Project Update Types
// ============================================================================

export interface ProjectUpdate {
  id: string
  project_id: string
  title: string
  content: string
  created_by: string | null
  created_at: string
  updated_at: string
  // Relations
  created_by_user?: User | null
}

// ============================================================================
// Form & API Types
// ============================================================================

export interface ProjectFormData {
  id?: string
  title: string
  slug: string
  description: string
  project_type: string
  category_id: string | null
  status: ProjectStatus
  tags: string[]
  github_url: string | null
  demo_url: string | null
  paper_url: string | null
  documentation_url: string | null
  authors: string[]
  publication_venue: string | null
  publication_year: number | null
  doi: string | null
  published_at?: string | null
}

export interface PostFormData {
  title: string
  content: string
  category_id: string | null
  project_id: string | null
}

export interface CommentFormData {
  content: string
  parent_comment_id?: string | null
}

// ============================================================================
// API Response Types
// ============================================================================

export interface ApiResponse<T = unknown> {
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  count: number
  page: number
  pageSize: number
  totalPages: number
}

// ============================================================================
// Dashboard Types
// ============================================================================

export interface DashboardStats {
  totalProjects: number
  publishedProjects: number
  draftProjects: number
  totalUsers: number
  totalPosts: number
  totalComments: number
  pendingModeration: number
}

// ============================================================================
// Search & Filter Types
// ============================================================================

export interface SearchParams {
  search?: string
  category?: string
  type?: string
  status?: string
  sort?: 'newest' | 'oldest' | 'popular' | 'recent'
  page?: number
  limit?: number
}

export interface SortOption {
  value: string
  label: string
}
