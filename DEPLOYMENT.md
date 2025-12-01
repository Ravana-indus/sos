# Deployment Guide

Quick reference for deploying the Flood Relief Platform to production.

## Quick Start

```bash
# Run automated deployment script
./deployment/deploy.sh
```

## Manual Deployment

### 1. Pre-Deployment

```bash
# Ensure on main branch
git checkout main
git pull origin main

# Install dependencies
npm ci

# Run checks
npm run type-check
npm run lint
npm run build

# Run tests (optional)
npm run test:e2e
```

### 2. Deploy

**Option A: Automatic (Recommended)**
```bash
# Push to main branch
git push origin main
# Vercel will automatically deploy
```

**Option B: Manual via CLI**
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

### 3. Post-Deployment

```bash
# Run smoke tests
curl -I https://your-domain.com

# Check monitoring
# - Vercel Dashboard: https://vercel.com/dashboard
# - Sentry: https://sentry.io
# - Supabase: https://supabase.com/dashboard
```

## Environment Variables

Required environment variables for production:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-production-anon-key

# Sentry (Optional)
NEXT_PUBLIC_SENTRY_DSN=https://your-dsn@sentry.io/project-id
SENTRY_AUTH_TOKEN=your-sentry-auth-token
SENTRY_ORG=your-org-name
SENTRY_PROJECT=your-project-name

# Environment
NODE_ENV=production
```

Configure in Vercel Dashboard → Project Settings → Environment Variables

## Database Migrations

```bash
# Link to production project
supabase link --project-ref your-production-project-ref

# Apply migrations
supabase db push

# Verify
supabase db diff
```

## Rollback

If deployment has issues:

**Via Vercel Dashboard:**
1. Go to Deployments
2. Find previous working deployment
3. Click "..." → "Promote to Production"

**Via CLI:**
```bash
vercel rollback
```

## Monitoring

After deployment, monitor:

- **Vercel Analytics**: https://vercel.com/dashboard/[project]/analytics
- **Sentry**: https://sentry.io/organizations/[org]/issues/
- **Supabase**: https://supabase.com/dashboard/project/[project]/reports

## Troubleshooting

### Build Fails
```bash
# Test locally
npm run build

# Check errors
npm run type-check
npm run lint
```

### Database Issues
```bash
# Test connection
psql -h your-db-host -U postgres -d postgres

# Check Supabase status
# https://status.supabase.com/
```

### High Error Rate
1. Check Sentry dashboard
2. Review Vercel logs
3. Consider rollback
4. Deploy fix

## Support

- **Vercel**: support@vercel.com
- **Supabase**: support@supabase.io
- **Sentry**: support@sentry.io

## Detailed Documentation

For detailed deployment instructions, see:
- [deployment/README.md](deployment/README.md) - Complete deployment guide
- [deployment/pre-deployment-checklist.md](deployment/pre-deployment-checklist.md) - Pre-deployment checklist
- [monitoring/README.md](monitoring/README.md) - Monitoring setup

## Emergency Contacts

Document your team's emergency contacts:
- On-call engineer: [phone/email]
- Team lead: [phone/email]
- DevOps: [phone/email]
