# Complete Implementation Roadmap

**Goal:** Build a research organization template with project showcase, community discussions, and role-based access control.

**Timeline:** 48 hours (2 days)

**Approach:** Implement each feature as a draft, then optimize with AI help.

---

## Overview: What You're Building

```
┌─────────────────────────────────────────────────────────┐
│                    User Flow                            │
├─────────────────────────────────────────────────────────┤
│  1. Sign Up/Login → 2. Dashboard (role-based)          │
│  3. Browse Projects (public) → 4. Community Discussions │
│  5. Admin/Manager: Create Projects via Dashboard        │
└─────────────────────────────────────────────────────────┘
```

**Key Features:**
- **Projects Page** - Public showcase (created by org through Dashboard)
- **Community Page** - Discussion threads with voting
- **Dashboard** - Admin/Manager create and manage projects
- **No Team Members** - Focus on projects and community only

**Tech Stack:**
- Next.js (App Router)
- Supabase (Database + Auth)
- TypeScript
- Tailwind CSS

---

## Implementation Order (Dependencies)

```
1. Supabase Setup (Foundation)
   ↓
2. Auth Flow Fix (Required for everything)
   ↓
3. RBAC System (Required for dashboard)
   ↓
4. CMS Module (Projects + Updates)
   ↓
5. Dashboard (Uses RBAC + CMS)
   ↓
6. Community Tab (Uses Auth + RBAC)
   ↓
7. Background Tasks (Optional, can do last)
   ↓
8. Template Structure (Organize everything)
   ↓
9. Documentation (Final step)
```

---

## Phase 1: Foundation (Day 1 Morning)

### ✅ Task 1: Supabase Setup (Schema + RLS)

**Status:** [ ] Not Started | [ ] In Progress | [ ] Complete

**Time Estimate:** 1-2 hours

**What to do:**
1. Follow the guide in `supabase-schema-template.md`
2. Create required tables (skip team_members - not needed)
3. Set up RLS policies
4. Add yourself as admin

**Note:** Skip the `team_members` table - we're only building projects and community features.

**Checkpoints:**
- [ ] Required tables created in Supabase dashboard
- [ ] Can query tables from SQL Editor
- [ ] RLS policies visible in Authentication → Policies
- [ ] Your user has admin role

**When to ask AI:**
- If you get SQL errors → Ask: "Help debug this SQL error: [paste error]"
- If RLS blocks your queries → Ask: "Why can't I access this table?"

**Files you'll create/modify:**
- None (all in Supabase dashboard)

---

### ✅ Task 2: Login & Auth Flow Fix

**Status:** [x] Complete

**Time Estimate:** 2-3 hours

**Dependencies:** Task 1 (Supabase setup)

**What to do:**

#### Step 1: Fix Sign Up Flow
1. Check `src/app/(withoutNavbar)/login/page.tsx`
2. Uncomment or create signup form
3. Add server action for signup
4. After signup, automatically assign 'member' role

**Draft Implementation:**
```typescript
// src/app/(withoutNavbar)/login/actions.ts
export async function signup(formData: FormData) {
  const supabase = await createClient()
  
  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { data: authData, error: authError } = await supabase.auth.signUp(data)
  
  if (authError) {
    return { error: authError.message }
  }

  // Auto-assign member role
  if (authData.user) {
    await supabase.from('user_roles').insert({
      user_id: authData.user.id,
      role: 'member'
    })
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}
```

#### Step 2: Fix Login Flow
1. Check existing login action
2. Ensure it redirects correctly
3. Add error handling

#### Step 3: Add Auth Middleware
1. Check `src/middleware.ts`
2. Ensure protected routes require auth
3. Redirect unauthenticated users to `/login`

**Checkpoints:**
- [x] Can sign up new user
- [x] New user gets 'member' role automatically
- [x] Can log in with existing user
- [x] Protected routes redirect to login if not authenticated
- [x] Logout works correctly

**When to ask AI:**
- If signup doesn't work → Ask: "Debug my signup flow: [paste code]"
- If redirects fail → Ask: "Why isn't my auth redirect working?"

**Files you'll modify:**
- `src/app/(withoutNavbar)/login/actions.ts`
- `src/app/(withoutNavbar)/login/page.tsx`
- `src/middleware.ts`
- `src/utils/supabase/server.ts` (if needed)

---

### ✅ Task 3: Lightweight RBAC (Admin/Manager/User)

**Status:** [x] Complete

**Time Estimate:** 2-3 hours

**Dependencies:** Task 1, Task 2

**What to do:**

#### Step 1: Create Role Helper Functions
Create `src/utils/roles.ts`:

```typescript
import { createClient } from '@/utils/supabase/server'

export type UserRole = 'admin' | 'manager' | 'member'

export async function getUserRole(userId: string): Promise<UserRole> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)
    .single()
  
  return (data?.role as UserRole) || 'member'
}

export async function requireRole(
  userId: string, 
  allowedRoles: UserRole[]
): Promise<boolean> {
  const role = await getUserRole(userId)
  return allowedRoles.includes(role)
}
```

#### Step 2: Create Server-Side Role Protection (PRIMARY SECURITY)

⚠️ **CRITICAL SECURITY**: Always use server-side role checks for security. Client-side checks are for UX only and can be bypassed.

Create `src/utils/server-role-check.ts`:

```typescript
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { requireRole, type UserRole } from '@/utils/roles'

/**
 * Server-side role check helper for page components
 * Use this in your page.tsx files to protect routes server-side.
 * 
 * @example
 * // app/admin/page.tsx
 * export default async function AdminPage() {
 *   await requireServerRole(['admin'])
 *   return <AdminContent />
 * }
 */
export async function requireServerRole(allowedRoles: UserRole[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const hasAccess = await requireRole(user.id, allowedRoles)
  if (!hasAccess) {
    redirect('/dashboard')
  }

  return user
}
```

**Usage in page components:**
```typescript
// app/dashboard/admin/page.tsx
import { requireServerRole } from '@/utils/server-role-check'

export default async function AdminPage() {
  // ✅ This runs on the server and cannot be bypassed
  await requireServerRole(['admin'])
  
  return <AdminContent />
}
```

#### Step 2b: Create Client-Side Role Guard (UX ONLY - NOT SECURE)

⚠️ **WARNING**: This component is for UX only! It can be bypassed by manipulating JavaScript.
Always implement server-side checks in page.tsx files.

Create `src/components/auth/RoleGuard.tsx`:

```typescript
'use client'
/**
 * ⚠️ SECURITY WARNING: This is CLIENT-SIDE for UX only!
 * Client-side checks can be bypassed. Always use server-side checks in page.tsx
 * 
 * Use this ONLY for:
 * - Hiding/showing UI elements (UX)
 * - Client-side navigation hints
 */
export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  // ... implementation for UX only
  // See actual file for full implementation
}
```

#### Step 3: Update Database Schema
Add 'manager' role to user_roles table:

```sql
-- Update the CHECK constraint to include 'manager'
ALTER TABLE user_roles DROP CONSTRAINT user_roles_role_check;
ALTER TABLE user_roles ADD CONSTRAINT user_roles_role_check 
  CHECK (role IN ('admin', 'manager', 'member'));
```

#### Step 4: Create Role Management UI (Admin Only)
Create `src/app/(withoutNavbar)/dashboard/admin/roles/page.tsx`:

```typescript
// List all users and their roles
// Allow admins to change roles
```

**Checkpoints:**
- [x] Can check user role in server components
- [x] RoleGuard component works
- [x] Admin can access admin pages
- [x] Manager can access manager pages
- [x] Regular users can't access admin/manager pages
- [x] Admin can change user roles

**Security Best Practices:**

1. **Server-Side Protection (REQUIRED)**
   ```typescript
   // ✅ CORRECT: Server component with role check
   // app/admin/page.tsx
   export default async function AdminPage() {
     await requireServerRole(['admin']) // Runs on server, cannot be bypassed
     return <AdminContent />
   }
   ```

2. **API Route Protection (REQUIRED)**
   ```typescript
   // ✅ CORRECT: Verify role in API route
   // app/api/admin/data/route.ts
   export async function GET() {
     const supabase = await createClient()
     const { data: { user } } = await supabase.auth.getUser()
     if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
     
     const hasAccess = await requireRole(user.id, ['admin'])
     if (!hasAccess) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
     
     // Safe to proceed
   }
   ```

3. **Server Action Protection (REQUIRED)**
   ```typescript
   // ✅ CORRECT: Verify role in server action
   // app/actions.ts
   'use server'
   export async function adminAction() {
     const supabase = await createClient()
     const { data: { user } } = await supabase.auth.getUser()
     if (!user) return { error: 'Unauthorized' }
     
     const hasAccess = await requireRole(user.id, ['admin'])
     if (!hasAccess) return { error: 'Forbidden' }
     
     // Safe to proceed
   }
   ```

4. **Client-Side Checks (UX ONLY - NOT SECURE)**
   ```typescript
   // ⚠️ WARNING: This is for UX only, can be bypassed!
   // Use only for hiding/showing UI elements
   <RoleGuard allowedRoles={['admin']}>
     <AdminButton /> {/* User can still access via direct API calls */}
   </RoleGuard>
   ```

**When to ask AI:**
- If role checks fail → Ask: "Why isn't my role check working? [paste code]"
- If you need optimization → Ask: "Optimize my RBAC implementation"
- If you're unsure about security → Ask: "Is this role check secure?"

**Files you'll create:**
- `src/utils/roles.ts` - Role helper functions
- `src/utils/server-role-check.ts` - **Server-side role protection (PRIMARY SECURITY)**
- `src/components/auth/RoleGuard.tsx` - Client-side UX component (NOT for security)
- `src/app/(withoutNavbar)/dashboard/admin/roles/page.tsx` - Role management page

**Security Best Practices:**
1. ✅ **Always use server-side checks** in `page.tsx` files using `requireServerRole()`
2. ✅ **Verify roles in API routes** and server actions
3. ✅ **Use RLS policies** in Supabase for database-level security
4. ⚠️ **Client-side checks are UX only** - they can be bypassed
5. ✅ **Never trust client-side data** - always verify on the server

---

## Phase 2: Core Features (Day 1 Afternoon - Day 2 Morning)

### ✅ Task 4: CMS Module (Projects + Updates)

**Status:** [x] Complete

**Time Estimate:** 4-5 hours

**Dependencies:** Task 1, Task 2, Task 3

**What to do:**

#### Step 1: Create Public Projects List Page
Create `src/app/(withNavbar)/projects/page.tsx`:

```typescript
// Fetch all published projects (public view only)
// Display in grid/list view
// Filter by category
// Search functionality
// Note: Projects are READ-ONLY here - creation only via Dashboard
```

#### Step 2: Create Project Detail Page
Create `src/app/(withNavbar)/projects/[slug]/page.tsx`:

```typescript
// Fetch project by slug
// Display full project details
// Show related discussions (if any)
// Increment view_count
// Public read-only view
```

#### Step 3: Create Dashboard Project Manager
Create `src/app/(withoutNavbar)/dashboard/admin/projects/page.tsx`:

```typescript
// List all projects (published + drafts)
// Create new project form (ONLY way to create projects)
// Edit existing project
// Delete project
// Publish/unpublish toggle
// Only Admin/Manager can access
```

**Important:** Projects can ONLY be created through the Dashboard. The public projects page is read-only.

#### Step 4: Create Project Form Component
Create `src/components/admin/ProjectForm.tsx`:

```typescript
// Form fields:
// - title, slug, description
// - project_type, category
// - tags (array)
// - links (github, demo, paper, docs)
// - images (array)
// - authors, publication info
// - status, published_at
```

#### Step 5: Create Project Updates System
Create `src/app/(withNavbar)/projects/[slug]/updates/page.tsx`:

```typescript
// Show project updates/announcements
// Allow admins/managers to add updates
```

**Draft Implementation Structure:**
```
src/
  app/
    (withNavbar)/
      projects/
        page.tsx              # List all projects
        [slug]/
          page.tsx            # Project detail
          updates/
            page.tsx          # Project updates
    (withoutNavbar)/
      dashboard/
        admin/
          projects/
            page.tsx          # Admin project management
            [id]/
              edit/
                page.tsx      # Edit project
  components/
    admin/
      ProjectForm.tsx         # Reusable form
      ProjectCard.tsx         # Project display card
```

**Checkpoints:**
- [x] Public can view all published projects (read-only)
- [x] Can view project details on public page
- [x] Admin/Manager can create projects via Dashboard ONLY
- [x] Admin/Manager can edit existing project in Dashboard
- [x] Admin/Manager can delete project in Dashboard
- [x] Projects can be drafts or published
- [x] Search and filter work on public page
- [x] View count increments on public page
- [x] No way to create projects from public pages

**When to ask AI:**
- If queries are slow → Ask: "Optimize my project queries"
- If form validation fails → Ask: "Help debug my project form"
- If image upload doesn't work → Ask: "How do I handle image uploads?"

**Files you'll create:**
- `src/app/(withNavbar)/projects/page.tsx` (public, read-only)
- `src/app/(withNavbar)/projects/[slug]/page.tsx` (public, read-only)
- `src/app/(withoutNavbar)/dashboard/admin/projects/page.tsx` (create/edit here)
- `src/components/admin/ProjectForm.tsx` (used in Dashboard only)
- `src/components/admin/ProjectCard.tsx` (display component)

---

### ✅ Task 5: Dashboard (Role-Based Widgets)

**Status:** [x] Complete

**Time Estimate:** 3-4 hours

**Dependencies:** Task 3, Task 4

**What to do:**

#### Step 1: Create Dashboard Layout
Update `src/app/(withoutNavbar)/dashboard/page.tsx`:

```typescript
// Fetch user role
// Show different widgets based on role
// Admin: All stats + management
// Manager: Moderation tools + stats
// Member: Personal stats only
```

#### Step 2: Create Dashboard Widgets
Create `src/components/dashboard/`:

```
- StatsWidget.tsx          # General stats
- RecentProjects.tsx     # Recent projects
- PendingModeration.tsx  # For managers/admins
- UserActivity.tsx       # For members
- QuickActions.tsx        # Role-based actions
```

#### Step 3: Create Role-Specific Dashboard Sections

**Admin Dashboard:**
- Total projects (published/drafts)
- Total users
- Pending moderation items
- Recent activity
- Quick actions: Create project, Manage users

**Manager Dashboard:**
- Projects needing review
- Discussion moderation queue
- Recent comments/posts
- Quick actions: Moderate content

**Member Dashboard:**
- My projects (if any)
- My discussions
- Recent activity
- Quick actions: Create post, View projects

**Draft Implementation:**
```typescript
// src/app/(withoutNavbar)/dashboard/page.tsx
export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) redirect('/login')
  
  const role = await getUserRole(user.id)
  
  return (
    <div>
      <h1>Dashboard</h1>
      {role === 'admin' && <AdminDashboard />}
      {role === 'manager' && <ManagerDashboard />}
      {role === 'member' && <MemberDashboard />}
    </div>
  )
}
```

**Checkpoints:**
- [x] Dashboard shows correct widgets for each role
- [x] Stats are accurate
- [x] Quick actions work
- [x] Navigation is role-appropriate
- [x] Dashboard loads quickly

**When to ask AI:**
- If dashboard is slow → Ask: "Optimize my dashboard queries"
- If widgets don't render → Ask: "Debug my dashboard component"

**Files you'll create/modify:**
- `src/app/(withoutNavbar)/dashboard/page.tsx`
- `src/components/dashboard/StatsWidget.tsx`
- `src/components/dashboard/RecentProjects.tsx`
- `src/components/dashboard/PendingModeration.tsx`
- `src/components/dashboard/UserActivity.tsx`
- `src/components/dashboard/QuickActions.tsx`

---

### ✅ Task 6: Community Tab (Threads + Replies)

**Status:** [x] Complete

**Time Estimate:** 4-5 hours

**Dependencies:** Task 1, Task 2, Task 3

**What to do:**

#### Step 1: Create Discussion List Page
Create `src/app/(withNavbar)/community/page.tsx`:

```typescript
// List all discussion posts
// Sort by: New, Hot (vote_score), Top
// Filter by category
// Search posts
```

#### Step 2: Create Post Detail Page
Create `src/app/(withNavbar)/community/[postId]/page.tsx`:

```typescript
// Show post content
// Show nested comments
// Add comment form
// Vote buttons (upvote/downvote)
// Edit/delete if owner or admin
```

#### Step 3: Create Post Creation Form
Create `src/app/(withNavbar)/community/new/page.tsx`:

```typescript
// Title input
// Content (rich text or markdown)
// Category selector
// Optional: Link to project
// Submit button
```

#### Step 4: Create Comment Components
Create `src/components/community/`:

```
- CommentTree.tsx        # Nested comment display
- CommentForm.tsx        # Add comment form
- CommentItem.tsx        # Single comment with replies
- VoteButtons.tsx        # Upvote/downvote UI
```

#### Step 5: Implement Voting System
Create `src/app/api/community/vote/route.ts`:

```typescript
// Handle upvote/downvote
// Check if user already voted
// Update vote or create new
// Return updated vote_score
```

**Draft Implementation Structure:**
```
src/
  app/
    (withNavbar)/
      community/
        page.tsx                    # List all posts
        new/
          page.tsx                  # Create new post
        [postId]/
          page.tsx                  # Post detail + comments
    api/
      community/
        vote/
          route.ts                  # Vote API endpoint
        posts/
          route.ts                  # Create post API
        comments/
          route.ts                  # Create comment API
  components/
    community/
      PostCard.tsx                  # Post preview card
      PostDetail.tsx                # Full post view
      CommentTree.tsx               # Nested comments
      CommentForm.tsx               # Comment input
      VoteButtons.tsx               # Voting UI
```

**Checkpoints:**
- [x] Can view all discussion posts
- [x] Can create new post (authenticated users)
- [x] Can view post details
- [x] Can add comments
- [x] Can reply to comments (nested)
- [x] Can upvote/downvote posts
- [x] Can upvote/downvote comments
- [x] Vote scores update correctly
- [ ] Can edit own posts/comments (can be added later)
- [ ] Can delete own posts/comments (can be added later)
- [ ] Admins/managers can moderate (basic structure ready)

**When to ask AI:**
- If nested comments don't work → Ask: "Help with nested comment rendering"
- If voting is slow → Ask: "Optimize my voting system"
- If real-time updates needed → Ask: "Add real-time to discussions"

**Files you'll create:**
- `src/app/(withNavbar)/community/page.tsx`
- `src/app/(withNavbar)/community/new/page.tsx`
- `src/app/(withNavbar)/community/[postId]/page.tsx`
- `src/components/community/PostCard.tsx`
- `src/components/community/CommentTree.tsx`
- `src/components/community/VoteButtons.tsx`
- `src/app/api/community/vote/route.ts`

---

## Phase 3: Infrastructure (Day 2 Afternoon)

### ✅ Task 7: Cron Job / Background Task Setup

**Status:** [ ] Not Started | [ ] In Progress | [ ] Complete

**Time Estimate:** 2-3 hours

**Dependencies:** Task 1, Task 4, Task 6

**What to do:**

#### Step 1: Set Up Vercel Cron (or Supabase Edge Functions)

**Option A: Vercel Cron Jobs**
Create `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/cron/daily-tasks",
      "schedule": "0 0 * * *"
    }
  ]
}
```

**Option B: Supabase Edge Functions**
Create scheduled functions in Supabase dashboard

#### Step 2: Create Background Tasks

Create `src/app/api/cron/daily-tasks/route.ts`:

```typescript
// Tasks to run daily:
// - Update project view counts cache
// - Clean up old draft projects
// - Send digest emails (optional)
// - Update discussion counts
```

#### Step 3: Create One-Time Tasks

Create `src/app/api/cron/update-counts/route.ts`:

```typescript
// Manually trigger:
// - Recalculate all vote scores
// - Update all comment counts
// - Fix any data inconsistencies
```

**Draft Implementation:**
```typescript
// src/app/api/cron/daily-tasks/route.ts
export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Unauthorized', { status: 401 })
  }

  const supabase = await createClient()
  
  // Update discussion comment counts
  await supabase.rpc('update_comment_counts')
  
  // Clean up old data
  // ... other tasks
  
  return Response.json({ success: true })
}
```

**Checkpoints:**
- [ ] Cron job endpoint exists
- [ ] Can manually trigger tasks
- [ ] Tasks run successfully
- [ ] Error handling works
- [ ] Logging in place

**When to ask AI:**
- If cron doesn't trigger → Ask: "Why isn't my cron job running?"
- If tasks are slow → Ask: "Optimize my background tasks"

**Files you'll create:**
- `vercel.json` (or Supabase Edge Function)
- `src/app/api/cron/daily-tasks/route.ts`
- `src/app/api/cron/update-counts/route.ts`

---

### ✅ Task 8: Template Folder Structure

**Status:** [ ] Not Started | [ ] In Progress | [ ] Complete

**Time Estimate:** 1-2 hours

**Dependencies:** All previous tasks

**What to do:**

#### Step 1: Organize File Structure
Ensure consistent structure:

```
src/
  app/
    (withNavbar)/          # Public pages
      page.tsx
      projects/            # Public project showcase (read-only)
      community/           # Community discussions
      about/               # About page (optional)
    (withoutNavbar)/      # Auth-required pages
      login/
      dashboard/
        admin/
        manager/
  components/
    ui/                    # shadcn components
    admin/                 # Admin-specific
    dashboard/             # Dashboard widgets
    community/             # Community components
    auth/                  # Auth components
  utils/
    supabase/             # Supabase clients
    roles.ts              # Role helpers
    types.ts              # TypeScript types
  lib/
    utils.ts              # General utilities
```

#### Step 2: Create Type Definitions
Create `src/utils/types.ts`:

```typescript
// Database types
export type Project = { ... }
export type DiscussionPost = { ... }
export type UserRole = 'admin' | 'manager' | 'member'
// etc.
```

#### Step 3: Create Constants File
Create `src/utils/constants.ts`:

```typescript
export const ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  MEMBER: 'member'
} as const

export const PROJECT_STATUS = {
  ACTIVE: 'active',
  COMPLETED: 'completed',
  ARCHIVED: 'archived'
} as const
```

#### Step 4: Add Environment Variables Template
Create `.env.example`:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
CRON_SECRET=
```

**Checkpoints:**
- [ ] File structure is organized
- [ ] Types are defined
- [ ] Constants are centralized
- [ ] .env.example exists
- [ ] No duplicate code

**When to ask AI:**
- If structure is messy → Ask: "Help organize my project structure"
- If types are inconsistent → Ask: "Review my TypeScript types"

**Files you'll create/modify:**
- `src/utils/types.ts`
- `src/utils/constants.ts`
- `.env.example`
- Reorganize existing files as needed

---

### ✅ Task 9: README + Setup Docs

**Status:** [ ] Not Started | [ ] In Progress | [ ] Complete

**Time Estimate:** 1-2 hours

**Dependencies:** All previous tasks

**What to do:**

#### Step 1: Update Main README
Update `README.md`:

```markdown
# Research Organization Template

A Next.js template for research organizations to showcase projects and foster community discussions.

## Features
- Project showcase
- Community discussions
- Role-based access control
- Admin CMS

## Quick Start
1. Clone repository
2. Install dependencies: `npm install`
3. Set up Supabase (see SETUP.md)
4. Copy .env.example to .env
5. Run: `npm run dev`

## Documentation
- [Setup Guide](./docs/SETUP.md)
- [Deployment](./docs/DEPLOYMENT.md)
- [Contributing](./docs/CONTRIBUTING.md)
```

#### Step 2: Create Setup Documentation
Create `docs/SETUP.md`:

```markdown
# Setup Guide

## Prerequisites
- Node.js 18+
- Supabase account
- npm or yarn

## Step-by-Step Setup
1. Supabase setup
2. Environment variables
3. Database schema
4. Running locally
...
```

#### Step 3: Create Deployment Guide
Create `docs/DEPLOYMENT.md`:

```markdown
# Deployment Guide

## Vercel Deployment
1. Connect GitHub repo
2. Add environment variables
3. Deploy

## Supabase Setup
1. Create project
2. Run schema migrations
3. Configure RLS
...
```

#### Step 4: Create API Documentation
Create `docs/API.md`:

```markdown
# API Reference

## Endpoints
- /api/community/vote
- /api/cron/daily-tasks
...
```

**Checkpoints:**
- [ ] README is clear and helpful
- [ ] Setup guide is complete
- [ ] Deployment guide exists
- [ ] API docs are accurate
- [ ] Screenshots/examples included

**When to ask AI:**
- If docs are unclear → Ask: "Improve my documentation clarity"
- If missing info → Ask: "What's missing from my setup guide?"

**Files you'll create:**
- `README.md` (update)
- `docs/SETUP.md`
- `docs/DEPLOYMENT.md`
- `docs/API.md`

---

## Testing Checklist

After completing all tasks, test:

### Authentication
- [ ] Sign up works
- [ ] Login works
- [ ] Logout works
- [ ] Protected routes redirect correctly
- [ ] Session persists on refresh

### RBAC
- [ ] Admin can access admin pages
- [ ] Manager can access manager pages
- [ ] Members can't access admin/manager pages
- [ ] Role changes work

### Projects
- [ ] Can view all projects
- [ ] Can view project details
- [ ] Admin can create/edit/delete
- [ ] Search and filter work
- [ ] Drafts are hidden from public

### Community
- [ ] Can view all posts
- [ ] Can create post (authenticated)
- [ ] Can add comments
- [ ] Nested replies work
- [ ] Voting works
- [ ] Edit/delete own content works

### Dashboard
- [ ] Shows correct widgets per role
- [ ] Stats are accurate
- [ ] Quick actions work

### Background Tasks
- [ ] Cron jobs run (or can be triggered)
- [ ] Tasks complete successfully

---

## When to Ask AI for Help

### Debugging
- **Syntax errors** → "Fix this TypeScript error: [paste error]"
- **Runtime errors** → "Why is this failing? [paste code + error]"
- **Database errors** → "Help with this Supabase query: [paste query]"

### Optimization
- **Slow queries** → "Optimize this database query"
- **Large components** → "Refactor this component for performance"
- **Bundle size** → "Reduce my bundle size"

### Code Review
- **Best practices** → "Review this code for best practices"
- **Security** → "Check this code for security issues"
- **Architecture** → "Is this the right approach for [feature]?"

### Implementation Help
- **New feature** → "Help implement [feature] following my existing patterns"
- **Integration** → "How do I integrate [library] with my setup?"

---

## Daily Schedule Suggestion

### Day 1 (Morning - 4 hours)
- ✅ Task 1: Supabase Setup (1-2h)
- ✅ Task 2: Auth Flow Fix (2-3h)

### Day 1 (Afternoon - 4 hours)
- ✅ Task 3: RBAC System (2-3h)
- ✅ Task 4: CMS Module - Start (1-2h)

### Day 2 (Morning - 4 hours)
- ✅ Task 4: CMS Module - Complete (2-3h)
- ✅ Task 5: Dashboard (3-4h)

### Day 2 (Afternoon - 4 hours)
- ✅ Task 6: Community Tab (4-5h)

### Day 2 (Evening - 2 hours)
- ✅ Task 7: Background Tasks (2-3h)
- ✅ Task 8: Template Structure (1-2h)
- ✅ Task 9: Documentation (1-2h)

**Total: ~18-24 hours of focused work**

---

## Progress Tracking

Copy this to track your progress:

```
Phase 1: Foundation
[ ] Task 1: Supabase Setup
[ ] Task 2: Auth Flow Fix
[ ] Task 3: RBAC System

Phase 2: Core Features
[ ] Task 4: CMS Module
[ ] Task 5: Dashboard
[ ] Task 6: Community Tab

Phase 3: Infrastructure
[ ] Task 7: Background Tasks
[ ] Task 8: Template Structure
[ ] Task 9: Documentation
```

---

## Tips for Success

1. **Work in order** - Dependencies matter
2. **Test as you go** - Don't wait until the end
3. **Commit often** - Small, working commits
4. **Ask for help early** - Don't get stuck for hours
5. **Take breaks** - 48 hours is intense, pace yourself
6. **Focus on MVP first** - Polish can come later

---

**You've got this!** 🚀

Start with Task 1 and work through systematically. When you hit a roadblock, ask AI for help. Good luck!
