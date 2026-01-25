# Setup Guide

Complete step-by-step guide to set up the Research Organization Template.

## Prerequisites

Before starting, ensure you have:

- ✅ Node.js 18+ installed ([Download](https://nodejs.org/))
- ✅ A Supabase account ([Sign up for free](https://supabase.com))
- ✅ Git installed (for cloning the repository)
- ✅ A code editor (VS Code recommended)

## Step 1: Clone and Install

### 1.1 Clone the Repository

```bash
git clone <your-repo-url>
cd Next-ProjectSpace
```

### 1.2 Install Dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

## Step 2: Create Supabase Project

### 2.1 Create a New Project

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Click **"New Project"**
3. Fill in:
   - **Name:** Your project name
   - **Database Password:** Choose a strong password (save it!)
   - **Region:** Choose closest to your users
4. Click **"Create new project"**
5. Wait 2-3 minutes for the project to initialize

### 2.2 Get Your API Keys

1. In your Supabase project, go to **Settings → API**
2. Copy the following:
   - **Project URL** (under "Project URL")
   - **anon/public key** (under "Project API keys")

## Step 3: Configure Environment Variables

### 3.1 Create Environment File

```bash
cp .env.example .env.local
```

### 3.2 Add Your Credentials

Open `.env.local` and add your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

**Optional:** If you want to use email features:

```env
RESEND_API_KEY=your-resend-api-key
```

Get Resend API key from [resend.com/api-keys](https://resend.com/api-keys)

## Step 4: Set Up Database Schema

### 4.1 Open SQL Editor

1. In Supabase dashboard, go to **SQL Editor** (left sidebar)
2. Click **"New Query"**

### 4.2 Run Schema Scripts

We'll create tables in order. Copy and run each SQL block:

#### Step 4.2.1: User Roles Table

```sql
CREATE TABLE user_roles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'manager', 'member')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_user_roles_role ON user_roles(role);
```

#### Step 4.2.2: Categories Table

```sql
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  icon TEXT,
  color TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add default categories
INSERT INTO categories (name, slug, description, color) VALUES
  ('Artificial Intelligence', 'ai', 'AI and machine learning projects', '#3B82F6'),
  ('Biology', 'biology', 'Biological research and experiments', '#10B981'),
  ('Physics', 'physics', 'Physics research and simulations', '#8B5CF6'),
  ('General', 'general', 'General discussions', '#6B7280');
```

#### Step 4.2.3: Projects Table

```sql
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  project_type TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'archived')),
  tags TEXT[],
  category_id UUID REFERENCES categories(id),
  thumbnail_url TEXT,
  images TEXT[],
  github_url TEXT,
  demo_url TEXT,
  paper_url TEXT,
  documentation_url TEXT,
  authors TEXT[],
  publication_venue TEXT,
  publication_year INTEGER,
  doi TEXT,
  view_count INTEGER DEFAULT 0,
  discussion_count INTEGER DEFAULT 0,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  published_at TIMESTAMPTZ,
  search_vector tsvector GENERATED ALWAYS AS (
    to_tsvector('english', coalesce(title, '') || ' ' || coalesce(description, ''))
  ) STORED
);

CREATE INDEX idx_projects_category ON projects(category_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_created_by ON projects(created_by);
CREATE INDEX idx_projects_published_at ON projects(published_at);
CREATE INDEX idx_projects_search ON projects USING GIN(search_vector);
```

#### Step 4.2.4: Project Collaborators Table

```sql
CREATE TABLE project_collaborators (
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT,
  added_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (project_id, user_id)
);

CREATE INDEX idx_project_collaborators_user ON project_collaborators(user_id);
```

#### Step 4.2.5: Discussion Posts Table

```sql
CREATE TABLE discussion_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category_id UUID REFERENCES categories(id),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  comment_count INTEGER DEFAULT 0,
  vote_score INTEGER DEFAULT 0,
  is_pinned BOOLEAN DEFAULT false,
  is_locked BOOLEAN DEFAULT false,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  edited_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  search_vector tsvector GENERATED ALWAYS AS (
    to_tsvector('english', coalesce(title, '') || ' ' || coalesce(content, ''))
  ) STORED
);

CREATE INDEX idx_discussion_posts_category ON discussion_posts(category_id);
CREATE INDEX idx_discussion_posts_project ON discussion_posts(project_id);
CREATE INDEX idx_discussion_posts_created_by ON discussion_posts(created_by);
CREATE INDEX idx_discussion_posts_created_at ON discussion_posts(created_at DESC);
CREATE INDEX idx_discussion_posts_vote_score ON discussion_posts(vote_score DESC);
CREATE INDEX idx_discussion_posts_search ON discussion_posts USING GIN(search_vector);
```

#### Step 4.2.6: Discussion Comments Table

```sql
CREATE TABLE discussion_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES discussion_posts(id) ON DELETE CASCADE,
  parent_comment_id UUID REFERENCES discussion_comments(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  vote_score INTEGER DEFAULT 0,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  edited_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_discussion_comments_post ON discussion_comments(post_id);
CREATE INDEX idx_discussion_comments_parent ON discussion_comments(parent_comment_id);
CREATE INDEX idx_discussion_comments_created_by ON discussion_comments(created_by);
```

#### Step 4.2.7: Voting Tables

```sql
-- Votes on posts
CREATE TABLE post_votes (
  post_id UUID REFERENCES discussion_posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  vote_type INTEGER NOT NULL CHECK (vote_type IN (-1, 1)),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (post_id, user_id)
);

-- Votes on comments
CREATE TABLE comment_votes (
  comment_id UUID REFERENCES discussion_comments(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  vote_type INTEGER NOT NULL CHECK (vote_type IN (-1, 1)),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (comment_id, user_id)
);

CREATE INDEX idx_post_votes_user ON post_votes(user_id);
CREATE INDEX idx_comment_votes_user ON comment_votes(user_id);
```

#### Step 4.2.8: Announcements Table

```sql
CREATE TABLE announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  is_pinned BOOLEAN DEFAULT false,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ
);

CREATE INDEX idx_announcements_created_at ON announcements(created_at DESC);
```

#### Step 4.2.9: Project Updates Table

```sql
CREATE TABLE project_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_project_updates_project ON project_updates(project_id);
CREATE INDEX idx_project_updates_created_at ON project_updates(created_at DESC);
```

### 4.3 Create Database Functions

Run these functions to enable automatic updates:

```sql
-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_roles.user_id = is_admin.user_id
    AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to update post vote scores
CREATE OR REPLACE FUNCTION update_post_vote_score()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE discussion_posts
  SET vote_score = (
    SELECT COALESCE(SUM(vote_type), 0)
    FROM post_votes
    WHERE post_votes.post_id = COALESCE(NEW.post_id, OLD.post_id)
  )
  WHERE id = COALESCE(NEW.post_id, OLD.post_id);
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Function to update comment vote scores
CREATE OR REPLACE FUNCTION update_comment_vote_score()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE discussion_comments
  SET vote_score = (
    SELECT COALESCE(SUM(vote_type), 0)
    FROM comment_votes
    WHERE comment_votes.comment_id = COALESCE(NEW.comment_id, OLD.comment_id)
  )
  WHERE id = COALESCE(NEW.comment_id, OLD.comment_id);
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;
```

### 4.4 Create Triggers

```sql
-- Update timestamps
CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_discussion_posts_updated_at
  BEFORE UPDATE ON discussion_posts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_discussion_comments_updated_at
  BEFORE UPDATE ON discussion_comments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_announcements_updated_at
  BEFORE UPDATE ON announcements
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_project_updates_updated_at
  BEFORE UPDATE ON project_updates
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Update vote scores
CREATE TRIGGER update_post_vote_score_on_insert
  AFTER INSERT OR UPDATE OR DELETE ON post_votes
  FOR EACH ROW
  EXECUTE FUNCTION update_post_vote_score();

CREATE TRIGGER update_comment_vote_score_on_insert
  AFTER INSERT OR UPDATE OR DELETE ON comment_votes
  FOR EACH ROW
  EXECUTE FUNCTION update_comment_vote_score();
```

## Step 5: Set Up Row Level Security (RLS)

### 5.1 Enable RLS on All Tables

```sql
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_collaborators ENABLE ROW LEVEL SECURITY;
ALTER TABLE discussion_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE discussion_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE comment_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_updates ENABLE ROW LEVEL SECURITY;
```

### 5.2 Create RLS Policies

See the detailed RLS policies in [`.cursor/plans/supabase-schema-template.md`](../.cursor/plans/supabase-schema-template.md) starting from "Part 2: Row Level Security (RLS)".

**Quick Summary:**
- **Categories:** Public read, admin write
- **Projects:** Public read published, authenticated create/edit own, admin/managers full access
- **Discussion Posts:** Public read, authenticated create/edit own, admin/managers moderate
- **Comments:** Public read, authenticated create/edit own
- **Votes:** Authenticated users can vote
- **User Roles:** Users can read own role, admins can manage all

## Step 6: Set Yourself as Admin

### 6.1 Sign Up First

1. Run the development server: `npm run dev`
2. Go to `http://localhost:3000/signup`
3. Create an account with your email

### 6.2 Get Your User ID

In Supabase SQL Editor, run:

```sql
SELECT id, email FROM auth.users WHERE email = 'your-email@example.com';
```

Copy the `id` (UUID).

### 6.3 Assign Admin Role

```sql
INSERT INTO user_roles (user_id, role)
VALUES ('your-user-id-here', 'admin')
ON CONFLICT (user_id) DO UPDATE SET role = 'admin';
```

## Step 7: Test Your Setup

### 7.1 Start Development Server

```bash
npm run dev
```

### 7.2 Test Authentication

1. Go to `http://localhost:3000/login`
2. Log in with your admin account
3. You should be redirected to `/dashboard`

### 7.3 Test Admin Access

1. Go to `/dashboard/admin/projects`
2. You should see the project management interface
3. Try creating a test project

### 7.4 Test Public Pages

1. Log out
2. Visit `/projects` - should show published projects
3. Visit `/community` - should show discussion posts

## Troubleshooting

### "Email rate limit exceeded"

Supabase free tier has email rate limits. For development:

1. Go to **Authentication → Settings** in Supabase
2. Disable **"Enable email confirmations"**
3. Users can now sign up without email confirmation

### "Permission denied" errors

- Check that RLS policies are created
- Verify your user has the correct role
- Check Supabase logs for detailed error messages

### Can't see data after enabling RLS

- Make sure you've created RLS policies
- Verify policies allow the operations you're trying to perform
- Check that you're authenticated (for protected operations)

### Database connection errors

- Verify `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`
- Check that your Supabase project is active
- Ensure you're using the correct project credentials

## Next Steps

Once setup is complete:

1. ✅ Create your first project via the admin dashboard
2. ✅ Set up additional user roles (managers, members)
3. ✅ Customize categories and branding
4. ✅ Deploy to production (see [DEPLOYMENT.md](./DEPLOYMENT.md))

## Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [Project API Reference](./API.md)

---

**Need help?** Check the [API Documentation](./API.md) or open an issue on GitHub.
