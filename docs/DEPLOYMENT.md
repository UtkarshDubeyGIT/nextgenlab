# Deployment Guide

Complete guide to deploy the Research Organization Template to production.

## Prerequisites

- ✅ Completed [Setup Guide](./SETUP.md)
- ✅ Code pushed to a Git repository (GitHub, GitLab, or Bitbucket)
- ✅ Supabase project configured and tested
- ✅ Environment variables documented

## Deployment Options

### Option 1: Vercel (Recommended)

Vercel is the recommended platform for Next.js applications. It offers:

- ✅ Zero-config deployment
- ✅ Automatic HTTPS
- ✅ Global CDN
- ✅ Preview deployments for every PR
- ✅ Free tier available

### Option 2: Other Platforms

The application can also be deployed to:
- **Netlify** - Similar to Vercel, good Next.js support
- **Railway** - Simple deployment with database options
- **AWS Amplify** - AWS-based hosting
- **Self-hosted** - Docker, VPS, or dedicated server

---

## Deploy to Vercel

### Step 1: Prepare Your Repository

1. Ensure all code is committed and pushed:

```bash
git add .
git commit -m "Ready for deployment"
git push origin main
```

### Step 2: Connect to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Sign up or log in (GitHub account recommended)
3. Click **"Add New Project"**
4. Import your Git repository
5. Select the repository containing your project

### Step 3: Configure Project Settings

Vercel will auto-detect Next.js. Verify:

- **Framework Preset:** Next.js
- **Root Directory:** `./` (or your project root)
- **Build Command:** `npm run build` (auto-detected)
- **Output Directory:** `.next` (auto-detected)
- **Install Command:** `npm install` (auto-detected)

### Step 4: Add Environment Variables

In the Vercel project settings:

1. Go to **Settings → Environment Variables**
2. Add each variable from your `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
NEXT_PUBLIC_SITE_URL=https://your-domain.vercel.app
```

**Important:** 
- Use your production Supabase project URL
- Update `NEXT_PUBLIC_SITE_URL` to your Vercel domain (or custom domain)
- Add `RESEND_API_KEY` if using email features
- Add `CRON_SECRET` if using background jobs

### Step 5: Deploy

1. Click **"Deploy"**
2. Wait 2-3 minutes for build to complete
3. Your app will be live at `https://your-project.vercel.app`

### Step 6: Update Supabase Settings

1. Go to your Supabase project → **Authentication → URL Configuration**
2. Add your Vercel URL to **Redirect URLs:**
   - `https://your-project.vercel.app/**`
   - `https://your-project.vercel.app/auth/callback`
3. Add to **Site URL:** `https://your-project.vercel.app`

### Step 7: Set Up Custom Domain (Optional)

1. In Vercel project → **Settings → Domains**
2. Add your custom domain
3. Follow DNS configuration instructions
4. Update `NEXT_PUBLIC_SITE_URL` in environment variables
5. Update Supabase redirect URLs with your custom domain

---

## Deploy to Netlify

### Step 1: Connect Repository

1. Go to [netlify.com](https://netlify.com)
2. Sign up or log in
3. Click **"Add new site" → "Import an existing project"**
4. Connect your Git repository

### Step 2: Configure Build Settings

- **Build command:** `npm run build`
- **Publish directory:** `.next`
- **Node version:** 18.x or higher

### Step 3: Add Environment Variables

Go to **Site settings → Environment variables** and add:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
NEXT_PUBLIC_SITE_URL=https://your-site.netlify.app
```

### Step 4: Deploy

Click **"Deploy site"** and wait for the build to complete.

**Note:** Netlify requires a `netlify.toml` file for Next.js. Create one:

```toml
[build]
  command = "npm run build"
  publish = ".next"

[[plugins]]
  package = "@netlify/plugin-nextjs"
```

---

## Deploy to Railway

### Step 1: Create Railway Project

1. Go to [railway.app](https://railway.app)
2. Sign up or log in
3. Click **"New Project"**
4. Select **"Deploy from GitHub repo"**

### Step 2: Configure Environment

1. Add environment variables in Railway dashboard
2. Railway will auto-detect Next.js
3. Set **Start Command:** `npm start`

### Step 3: Deploy

Railway will automatically deploy on every push to your main branch.

---

## Post-Deployment Checklist

After deployment, verify:

### ✅ Authentication

- [ ] Can sign up new users
- [ ] Can log in with existing users
- [ ] Redirects work correctly
- [ ] Logout works

### ✅ Database Access

- [ ] Can view projects on public page
- [ ] Can view community posts
- [ ] Admin can access dashboard
- [ ] Can create/edit projects (admin/manager)

### ✅ Environment Variables

- [ ] All required variables are set
- [ ] Supabase URLs are correct
- [ ] Site URL matches deployment URL

### ✅ Security

- [ ] RLS policies are active
- [ ] Only admins can access admin routes
- [ ] Public pages are accessible
- [ ] Protected routes require authentication

### ✅ Performance

- [ ] Pages load quickly
- [ ] Images are optimized
- [ ] Database queries are efficient

---

## Environment Variables Reference

### Required

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...
```

### Optional

```env
NEXT_PUBLIC_SITE_URL=https://your-domain.com
RESEND_API_KEY=re_xxx...
CRON_SECRET=your-random-secret-string
```

---

## Troubleshooting

### Build Fails

**Error: "Module not found"**
- Ensure all dependencies are in `package.json`
- Run `npm install` locally to verify

**Error: "Environment variable missing"**
- Check all required variables are set in deployment platform
- Verify variable names match exactly (case-sensitive)

### Runtime Errors

**"Supabase connection failed"**
- Verify `NEXT_PUBLIC_SUPABASE_URL` is correct
- Check Supabase project is active
- Ensure RLS policies allow public access where needed

**"Redirect URL mismatch"**
- Add deployment URL to Supabase redirect URLs
- Update `NEXT_PUBLIC_SITE_URL` environment variable

**"Authentication not working"**
- Check Supabase redirect URLs include deployment domain
- Verify `NEXT_PUBLIC_SITE_URL` matches actual domain
- Check browser console for CORS errors

### Performance Issues

**Slow page loads**
- Enable Vercel Analytics to identify bottlenecks
- Check database query performance
- Optimize images (use Next.js Image component)
- Consider enabling ISR (Incremental Static Regeneration)

---

## Continuous Deployment

### Automatic Deployments

Most platforms deploy automatically on:
- Push to `main` branch → Production
- Pull requests → Preview deployments

### Manual Deployments

- **Vercel:** Trigger redeploy from dashboard
- **Netlify:** Click "Trigger deploy"
- **Railway:** Push to main branch or use CLI

### Preview Deployments

Every pull request gets a preview URL:
- Test changes before merging
- Share with team for review
- Verify environment variables work

---

## Monitoring & Analytics

### Vercel Analytics

1. Enable in Vercel dashboard → **Analytics**
2. Add to your app (already included in template)
3. View real-time metrics

### Supabase Monitoring

1. Go to Supabase dashboard → **Logs**
2. Monitor API usage
3. Check database performance
4. Review authentication logs

### Error Tracking

Consider adding:
- **Sentry** - Error tracking
- **LogRocket** - Session replay
- **Vercel Analytics** - Performance monitoring

---

## Backup & Recovery

### Database Backups

Supabase automatically backs up your database:
- **Free tier:** Daily backups (7-day retention)
- **Pro tier:** Point-in-time recovery

### Manual Backup

1. Go to Supabase → **Database → Backups**
2. Download SQL dump
3. Store securely

### Restore Backup

1. Go to Supabase → **Database → Backups**
2. Select backup point
3. Click "Restore"

---

## Scaling Considerations

### Database

- Monitor Supabase usage
- Upgrade plan if needed
- Optimize queries
- Use database indexes

### Application

- Enable Vercel Edge Functions for global performance
- Use ISR for static content
- Implement caching strategies
- Monitor bundle size

### Cost Optimization

- Use Supabase free tier for development
- Upgrade only when needed
- Monitor usage regularly
- Optimize database queries

---

## Security Best Practices

1. ✅ **Never commit `.env.local`** - Use platform environment variables
2. ✅ **Use RLS policies** - Database-level security
3. ✅ **Verify roles server-side** - Never trust client-side checks
4. ✅ **Keep dependencies updated** - Regular security patches
5. ✅ **Use HTTPS** - All platforms provide this automatically
6. ✅ **Monitor access logs** - Review Supabase logs regularly

---

## Next Steps

After successful deployment:

1. ✅ Set up custom domain
2. ✅ Configure email notifications (optional)
3. ✅ Set up monitoring and analytics
4. ✅ Create admin user accounts
5. ✅ Add initial content (projects, categories)
6. ✅ Share with your team!

---

**Need help?** Check the [API Documentation](./API.md) or open an issue on GitHub.
