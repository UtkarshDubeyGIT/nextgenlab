# Fix "Email Rate Limit Exceeded" Error

## The Problem

Supabase has rate limits on emails to prevent abuse. The free tier allows:
- **4 emails per hour per recipient**
- **12 emails per hour per project**

If you exceed these limits, you'll see "email rate limit exceeded" errors.

## Common Causes

1. **Email confirmation enabled** - Unconfirmed users trigger emails on each login attempt
2. **Rapid retry attempts** - Multiple failed login attempts send emails
3. **Development/testing** - Testing signup/login repeatedly hits limits quickly

## Solutions

### Option 1: Disable Email Confirmation (Recommended for Development)

1. Go to your Supabase Dashboard
2. Navigate to **Authentication → Settings**
3. Under **Email Auth**, find **"Enable email confirmations"**
4. **Disable** this setting
5. Click **Save**

**Note:** This is fine for development. For production, you may want to keep it enabled but use a custom SMTP provider with higher limits.

### Option 2: Wait for Rate Limit to Reset

- Rate limits reset after **1 hour**
- Wait and try again later

### Option 3: Use Custom SMTP (Production)

For production apps, configure a custom SMTP provider:
1. Go to **Authentication → Settings → SMTP Settings**
2. Configure your SMTP provider (SendGrid, Mailgun, AWS SES, etc.)
3. Custom SMTP providers have much higher rate limits

### Option 4: Upgrade Supabase Plan

Paid plans have higher email rate limits:
- **Pro Plan**: 100 emails/hour per recipient
- **Team Plan**: 500 emails/hour per recipient

## Prevention

The code has been updated to:
- ✅ Show user-friendly error messages
- ✅ Prevent double submissions with loading states
- ✅ Handle rate limit errors gracefully
- ✅ Check for email confirmation status

## Testing Tips

1. **Disable email confirmation** during development
2. **Use test emails** that you control
3. **Wait between attempts** when testing
4. **Clear browser cache/cookies** if needed

## Current Status

After applying the code changes:
- Users will see clear error messages
- Login button is disabled during submission
- Rate limit errors are handled gracefully
