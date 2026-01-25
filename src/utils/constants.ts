/**
 * Application constants
 * 
 * Centralized constants for roles, statuses, and configuration values.
 */

import { UserRole } from './roles'

// ============================================================================
// User Roles
// ============================================================================

export const ROLES = {
  ADMIN: 'admin' as const,
  MANAGER: 'manager' as const,
  MEMBER: 'member' as const,
} as const

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrator',
  manager: 'Manager',
  member: 'Member',
}

export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  admin: 'Full access to all features and settings',
  manager: 'Can manage projects and moderate content',
  member: 'Can view and participate in discussions',
}

// ============================================================================
// Project Constants
// ============================================================================

export const PROJECT_STATUS = {
  ACTIVE: 'active',
  COMPLETED: 'completed',
  ARCHIVED: 'archived',
} as const

export const PROJECT_STATUS_LABELS: Record<string, string> = {
  active: 'Active',
  completed: 'Completed',
  archived: 'Archived',
}

export const PROJECT_TYPES = {
  RESEARCH_PAPER: 'research_paper',
  SOFTWARE: 'software',
  EXPERIMENT: 'experiment',
  DATASET: 'dataset',
  OTHER: 'other',
} as const

export const PROJECT_TYPE_LABELS: Record<string, string> = {
  research_paper: 'Research Paper',
  software: 'Software',
  experiment: 'Experiment',
  dataset: 'Dataset',
  other: 'Other',
}

export const PROJECT_TYPE_COLORS: Record<string, string> = {
  research_paper: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  software: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  experiment: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
  dataset: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
  other: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
}

// ============================================================================
// Discussion Constants
// ============================================================================

export const SORT_OPTIONS = {
  NEWEST: 'newest',
  OLDEST: 'oldest',
  HOT: 'hot',
  TOP: 'top',
} as const

export const SORT_LABELS: Record<string, string> = {
  newest: 'Newest',
  oldest: 'Oldest',
  hot: 'Hot',
  top: 'Top',
}

// ============================================================================
// Voting Constants
// ============================================================================

export const VOTE_TYPES = {
  UPVOTE: 1,
  DOWNVOTE: -1,
} as const

// ============================================================================
// Pagination Constants
// ============================================================================

export const DEFAULT_PAGE_SIZE = 12
export const MAX_PAGE_SIZE = 100

// ============================================================================
// Route Constants
// ============================================================================

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  DASHBOARD: '/dashboard',
  PROJECTS: '/projects',
  COMMUNITY: '/community',
  ABOUT: '/about',
  CONTACT: '/contact',
  ADMIN: {
    BASE: '/dashboard/admin',
    PROJECTS: '/dashboard/admin/projects',
    ROLES: '/dashboard/admin/roles',
    USERS: '/dashboard/admin/users',
  },
} as const

// ============================================================================
// Feature Flags
// ============================================================================

export const FEATURES = {
  ENABLE_COMMENTS: true,
  ENABLE_VOTING: true,
  ENABLE_PROJECT_UPDATES: true,
  ENABLE_ANNOUNCEMENTS: true,
  ENABLE_EMAIL_NOTIFICATIONS: false,
} as const

// ============================================================================
// Validation Constants
// ============================================================================

export const VALIDATION = {
  MIN_PASSWORD_LENGTH: 8,
  MAX_TITLE_LENGTH: 200,
  MAX_CONTENT_LENGTH: 10000,
  MAX_TAGS: 10,
  MAX_AUTHORS: 20,
} as const

// ============================================================================
// Date/Time Constants
// ============================================================================

export const DATE_FORMATS = {
  DISPLAY: 'MMM dd, yyyy',
  FULL: 'MMMM dd, yyyy',
  DATETIME: 'MMM dd, yyyy HH:mm',
  TIME: 'HH:mm',
} as const
