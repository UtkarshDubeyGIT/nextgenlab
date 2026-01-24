# Supabase Setup Guide: Database Schema + Security

A simple step-by-step guide to set up your database for a project showcase and community discussion platform.

---

## What You're Building

Your app will have:
- ✅ Projects showcase (research papers, software, experiments)
- ✅ Discussion boards (Reddit-style with posts, comments, voting)
- ✅ Team member profiles
- ✅ Announcements
- ✅ User roles (Admin vs Member)

---

## Prerequisites

- [ ] Supabase account created
- [ ] Project created in Supabase dashboard
- [ ] SQL Editor open in Supabase dashboard

**Where to find SQL Editor:** Left sidebar → SQL Editor → New Query

---

## Part 1: Create Database Tables

### Step 1: User Roles Table

**What it does:** Tracks who is an admin vs regular member

**Action:** Copy and paste this into SQL Editor, then click "Run"

```sql
CREATE TABLE user_roles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'member')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_user_roles_role ON user_roles(role);
```

**Check:** Look for "Success" message. If you see an error, check the error message.

---

### Step 2: Categories Table

**What it does:** Organizes projects and discussions (like "AI", "Biology", etc.)

**Action:** Run this SQL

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

**Check:** Go to Table Editor → categories. You should see 4 categories.

---

### Step 3: Projects Table

**What it does:** Stores all your projects (research papers, software, etc.)

**Action:** Run this SQL (it's long, but just copy all of it)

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

**Check:** Table Editor → projects table should exist

---

### Step 4: Project Collaborators Table

**What it does:** Links team members to projects (many-to-many relationship)

**Action:** Run this SQL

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

---

### Step 5: Discussion Posts Table

**What it does:** Stores discussion threads (like Reddit posts)

**Action:** Run this SQL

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

---

### Step 6: Discussion Comments Table

**What it does:** Stores comments on posts (supports nested replies)

**Action:** Run this SQL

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

---

### Step 7: Voting Tables

**What it does:** Stores upvotes/downvotes for posts and comments

**Action:** Run this SQL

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

---

### Step 8: Team Members & Announcements Tables

**What it does:** Team profiles and org announcements

**Action:** Run this SQL

```sql
-- Team members
CREATE TABLE team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  bio TEXT,
  photo_url TEXT,
  expertise TEXT[],
  social_linkedin TEXT,
  social_github TEXT,
  social_twitter TEXT,
  is_visible BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Announcements
CREATE TABLE announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  is_published BOOLEAN DEFAULT false,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_team_members_visible ON team_members(is_visible, display_order);
CREATE INDEX idx_announcements_published ON announcements(is_published, created_at DESC);
```

**Check:** You should now have 10 tables total. Count them in Table Editor.

---

## Part 2: Create Automatic Functions

### Step 9: Auto-Update Timestamps

**What it does:** Automatically updates `updated_at` when you edit records

**Action:** Run this SQL

```sql
-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables
CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON projects FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_discussion_posts_updated_at
  BEFORE UPDATE ON discussion_posts FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_discussion_comments_updated_at
  BEFORE UPDATE ON discussion_comments FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_team_members_updated_at
  BEFORE UPDATE ON team_members FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_announcements_updated_at
  BEFORE UPDATE ON announcements FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

---

### Step 10: Auto-Update Vote Scores

**What it does:** Automatically calculates vote scores when votes change

**Action:** Run this SQL

```sql
-- Function for post votes
CREATE OR REPLACE FUNCTION update_post_vote_score()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE discussion_posts
  SET vote_score = (
    SELECT COALESCE(SUM(vote_type), 0)
    FROM post_votes
    WHERE post_id = COALESCE(NEW.post_id, OLD.post_id)
  )
  WHERE id = COALESCE(NEW.post_id, OLD.post_id);
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_post_vote_score_trigger
AFTER INSERT OR UPDATE OR DELETE ON post_votes
FOR EACH ROW EXECUTE FUNCTION update_post_vote_score();

-- Function for comment votes
CREATE OR REPLACE FUNCTION update_comment_vote_score()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE discussion_comments
  SET vote_score = (
    SELECT COALESCE(SUM(vote_type), 0)
    FROM comment_votes
    WHERE comment_id = COALESCE(NEW.comment_id, OLD.comment_id)
  )
  WHERE id = COALESCE(NEW.comment_id, OLD.comment_id);
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_comment_vote_score_trigger
AFTER INSERT OR UPDATE OR DELETE ON comment_votes
FOR EACH ROW EXECUTE FUNCTION update_comment_vote_score();
```

---

## Part 3: Enable Security (Row Level Security)

### Step 11: Enable RLS on All Tables

**What it does:** Turns on security so users can only access what they're allowed to

**Action:** Run this SQL

```sql
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_collaborators ENABLE ROW LEVEL SECURITY;
ALTER TABLE discussion_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE discussion_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE comment_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
```

**Important:** After this, NO ONE can access data until you create policies (next step).

---

### Step 12: Create Admin Check Function

**What it does:** Helper function to check if a user is an admin

**Action:** Run this SQL

```sql
CREATE OR REPLACE FUNCTION is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_roles.user_id = $1 AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER;
```

---

### Step 13: Create Security Policies

**What it does:** Defines who can read/write/delete data

**Action:** Run each section below one at a time

#### Projects Policies

```sql
-- Anyone can view published projects
CREATE POLICY "Public can view published projects"
  ON projects FOR SELECT
  USING (published_at IS NOT NULL);

-- Creators and admins can view drafts
CREATE POLICY "Creators can view own projects"
  ON projects FOR SELECT
  USING (created_by = auth.uid() OR is_admin(auth.uid()));

-- Only admins can create projects
CREATE POLICY "Admins can insert projects"
  ON projects FOR INSERT
  TO authenticated
  WITH CHECK (is_admin(auth.uid()));

-- Admins and creators can update
CREATE POLICY "Admins and creators can update projects"
  ON projects FOR UPDATE
  TO authenticated
  USING (created_by = auth.uid() OR is_admin(auth.uid()))
  WITH CHECK (created_by = auth.uid() OR is_admin(auth.uid()));

-- Only admins can delete
CREATE POLICY "Admins can delete projects"
  ON projects FOR DELETE
  TO authenticated
  USING (is_admin(auth.uid()));
```

#### Discussion Posts Policies

```sql
-- Anyone can view posts
CREATE POLICY "Anyone can view discussion posts"
  ON discussion_posts FOR SELECT
  USING (true);

-- Logged-in users can create posts
CREATE POLICY "Authenticated users can create posts"
  ON discussion_posts FOR INSERT
  TO authenticated
  WITH CHECK (created_by = auth.uid());

-- Creators and admins can update
CREATE POLICY "Creators and admins can update posts"
  ON discussion_posts FOR UPDATE
  TO authenticated
  USING (created_by = auth.uid() OR is_admin(auth.uid()))
  WITH CHECK (created_by = auth.uid() OR is_admin(auth.uid()));

-- Creators and admins can delete
CREATE POLICY "Creators and admins can delete posts"
  ON discussion_posts FOR DELETE
  TO authenticated
  USING (created_by = auth.uid() OR is_admin(auth.uid()));
```

#### Discussion Comments Policies

```sql
-- Anyone can view comments
CREATE POLICY "Anyone can view comments"
  ON discussion_comments FOR SELECT
  USING (true);

-- Logged-in users can create comments
CREATE POLICY "Authenticated users can create comments"
  ON discussion_comments FOR INSERT
  TO authenticated
  WITH CHECK (created_by = auth.uid());

-- Creators and admins can update
CREATE POLICY "Creators and admins can update comments"
  ON discussion_comments FOR UPDATE
  TO authenticated
  USING (created_by = auth.uid() OR is_admin(auth.uid()))
  WITH CHECK (created_by = auth.uid() OR is_admin(auth.uid()));

-- Creators and admins can delete
CREATE POLICY "Creators and admins can delete comments"
  ON discussion_comments FOR DELETE
  TO authenticated
  USING (created_by = auth.uid() OR is_admin(auth.uid()));
```

#### Voting Policies

```sql
-- Anyone can view votes
CREATE POLICY "Anyone can view votes"
  ON post_votes FOR SELECT
  USING (true);

CREATE POLICY "Anyone can view comment votes"
  ON comment_votes FOR SELECT
  USING (true);

-- Logged-in users can vote
CREATE POLICY "Authenticated users can vote on posts"
  ON post_votes FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Authenticated users can vote on comments"
  ON comment_votes FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Users can change their votes
CREATE POLICY "Users can update own post votes"
  ON post_votes FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own comment votes"
  ON comment_votes FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Users can remove their votes
CREATE POLICY "Users can delete own post votes"
  ON post_votes FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete own comment votes"
  ON comment_votes FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());
```

#### Categories, Team, Announcements Policies

```sql
-- Categories: Public read, admin write
CREATE POLICY "Anyone can view categories"
  ON categories FOR SELECT USING (true);

CREATE POLICY "Admins can manage categories"
  ON categories FOR ALL
  TO authenticated
  USING (is_admin(auth.uid()));

-- Team: Public read visible, admin write
CREATE POLICY "Anyone can view visible team members"
  ON team_members FOR SELECT
  USING (is_visible = true);

CREATE POLICY "Admins can view all team members"
  ON team_members FOR SELECT
  USING (is_admin(auth.uid()));

CREATE POLICY "Admins can manage team members"
  ON team_members FOR ALL
  TO authenticated
  USING (is_admin(auth.uid()));

-- Announcements: Public read published, admin write
CREATE POLICY "Anyone can view published announcements"
  ON announcements FOR SELECT
  USING (is_published = true);

CREATE POLICY "Admins can view all announcements"
  ON announcements FOR SELECT
  USING (is_admin(auth.uid()));

CREATE POLICY "Admins can manage announcements"
  ON announcements FOR ALL
  TO authenticated
  USING (is_admin(auth.uid()));

-- User roles: Users see own, admins see all
CREATE POLICY "Users can view own role"
  ON user_roles FOR SELECT
  USING (user_id = auth.uid() OR is_admin(auth.uid()));

CREATE POLICY "Admins can manage roles"
  ON user_roles FOR ALL
  TO authenticated
  USING (is_admin(auth.uid()));
```

---

## Part 4: Add Your First Admin User

### Step 14: Make Yourself an Admin

**What it does:** Gives you admin privileges

**Action:** 
1. Go to Authentication → Users in Supabase dashboard
2. Find your user email
3. Copy your user ID (UUID)
4. Replace `YOUR_USER_ID_HERE` in the SQL below with your actual user ID
5. Run the SQL

```sql
INSERT INTO user_roles (user_id, role)
VALUES ('YOUR_USER_ID_HERE', 'admin');
```

**Alternative:** If you know your email, use this instead:

```sql
INSERT INTO user_roles (user_id, role)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'your-email@example.com'),
  'admin'
);
```

**Check:** Run this to verify:
```sql
SELECT * FROM user_roles;
```
You should see your user with role = 'admin'

---

## Part 5: Test Everything

### Step 15: Insert Sample Data

**Action:** Replace `YOUR_USER_ID_HERE` with your actual user ID, then run:

```sql
-- Sample project
INSERT INTO projects (
  title, slug, description, project_type, category_id,
  tags, github_url, created_by, published_at
)
VALUES (
  'AI Research Assistant',
  'ai-research-assistant',
  'An AI-powered tool to help researchers analyze papers',
  'software',
  (SELECT id FROM categories WHERE slug = 'ai'),
  ARRAY['AI', 'Research', 'Python'],
  'https://github.com/example/ai-assistant',
  'YOUR_USER_ID_HERE',
  NOW()
);

-- Sample discussion post
INSERT INTO discussion_posts (title, content, category_id, created_by)
VALUES (
  'Welcome to the community!',
  'This is our first discussion post. Feel free to introduce yourself!',
  (SELECT id FROM categories WHERE slug = 'general'),
  'YOUR_USER_ID_HERE'
);
```

**Check:** 
- Go to Table Editor → projects (should see 1 project)
- Go to Table Editor → discussion_posts (should see 1 post)

---

### Step 16: Test Queries

**Action:** Run these queries to verify everything works:

```sql
-- 1. View all projects
SELECT p.*, c.name as category_name
FROM projects p
LEFT JOIN categories c ON p.category_id = c.id
WHERE p.published_at IS NOT NULL
ORDER BY p.created_at DESC;

-- 2. View all discussion posts
SELECT dp.*, 
  (SELECT COUNT(*) FROM discussion_comments WHERE post_id = dp.id) as comment_count
FROM discussion_posts dp
ORDER BY dp.created_at DESC;

-- 3. Check if you're admin (replace with your user ID)
SELECT is_admin('YOUR_USER_ID_HERE');
-- Should return: true
```

---

## ✅ Completion Checklist

- [ ] All 10 tables created
- [ ] Triggers created (timestamp updates, vote scores)
- [ ] RLS enabled on all tables
- [ ] All security policies created
- [ ] You're set as admin
- [ ] Sample data inserted
- [ ] Test queries work

---

## What's Next?

Once everything is set up:

1. **Connect to your Next.js app** - Use the Supabase client to fetch data
2. **Build UI components** - Projects list, discussion board, etc.
3. **Add authentication** - Users can sign up and log in
4. **Implement CRUD operations** - Create, read, update, delete projects/posts

---

## Troubleshooting

**Error: "relation already exists"**
- The table already exists. Skip that step or drop it first: `DROP TABLE table_name;`

**Error: "permission denied"**
- Make sure you're running SQL as the database owner (default in SQL Editor)

**Can't see data after enabling RLS**
- You need to create policies first (Step 13)

**"is_admin" function not found**
- Make sure you ran Step 12 before Step 13

---

## Quick Reference

**Tables Created:**
1. user_roles
2. categories
3. projects
4. project_collaborators
5. discussion_posts
6. discussion_comments
7. post_votes
8. comment_votes
9. team_members
10. announcements

**Key Functions:**
- `is_admin(user_id)` - Check if user is admin
- `update_updated_at_column()` - Auto-update timestamps
- `update_post_vote_score()` - Auto-calculate vote scores
- `update_comment_vote_score()` - Auto-calculate comment vote scores

---

**Estimated Time:** 1-2 hours

**You've got this!** 🚀
