# Production Deployment Guide

This guide covers the complete process for deploying the Flood Relief Platform to production.

## Prerequisites

Before deploying to production, ensure:

- [ ] All tests pass (e2e, performance, security)
- [ ] Code review completed
- [ ] Database migrations tested
- [ ] Environment variables documented
- [ ] Monitoring configured
- [ ] Backup strategy in place
- [ ] Rollback plan documented

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Production Stack                         │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  Frontend (Vercel)                                           │
│  ├── Next.js Application                                     │
│  ├── Edge Functions                                          │
│  ├── CDN (Global)                                            │
│  └── Analytics                                               │
│                                                               │
│  Backend (Supabase)                                          │
│  ├── PostgreSQL Database                                     │
│  ├── Authentication                                          │
│  ├── Storage                                                 │
│  ├── Realtime                                                │
│  └── Edge Functions                                          │
│                                                               │
│  Monitoring                                                  │
│  ├── Vercel Analytics                                        │
│  ├── Sentry (Errors & Performance)                          │
│  └── Supabase Monitoring                                     │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

## Step-by-Step Deployment

### 1. Prepare Supabase Production Database

#### 1.1 Create Production Project

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Click "New Project"
3. Fill in details:
   - **Name**: flood-relief-platform-prod
   - **Database Password**: Generate strong password (save securely)
   - **Region**: Choose closest to Sri Lanka (Singapore recommended)
   - **Pricing Plan**: Pro or higher for production

#### 1.2 Apply Database Migrations

```bash
# Install Supabase CLI if not already installed
npm install -g supabase

# Link to production project
supabase link --project-ref your-production-project-ref

# Apply all migrations
supabase db push

# Verify migrations
supabase db diff
```

#### 1.3 Seed Initial Data

```bash
# Run seed script for geographic data
psql -h your-production-db-host \
     -U postgres \
     -d postgres \
     -f supabase/seed.sql
```

#### 1.4 Configure RLS Policies

Verify all RLS policies are applied:

```sql
-- Check RLS is enabled on all tables
SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
AND rowsecurity = false;

-- Should return no rows
```

#### 1.5 Set Up Database Backups

1. Go to Project Settings → Database
2. Enable Point-in-Time Recovery (PITR)
3. Configure backup retention (7 days minimum)
4. Test restore process

### 2. Configure Vercel Production Deployment

#### 2.1 Create Vercel Project

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "Add New Project"
3. Import your Git repository
4. Configure project:
   - **Framework Preset**: Next.js
   - **Root Directory**: ./
   - **Build Command**: `npm run build`
   - **Output Directory**: .next
   - **Install Command**: `npm install`

#### 2.2 Configure Environment Variables

In Vercel Project Settings → Environment Variables, add:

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

**Important:** Use production Supabase credentials, not development!

#### 2.3 Configure Domains

1. Go to Project Settings → Domains
2. Add your custom domain:
   - Example: `floodrelief.lk`
   - Example: `www.floodrelief.lk`
3. Configure DNS records as instructed by Vercel
4. Wait for SSL certificate provisioning

#### 2.4 Configure Build Settings

In Project Settings → General:

- **Node.js Version**: 20.x (or latest LTS)
- **Build Command**: `npm run build`
- **Output Directory**: `.next`
- **Install Command**: `npm install`

### 3. Deploy to Production

#### 3.1 Deploy via Git

**Option 1: Deploy from main branch (recommended)**

```bash
# Ensure you're on main branch
git checkout main

# Pull latest changes
git pull origin main

# Push to trigger deployment
git push origin main
```

Vercel will automatically:
1. Detect the push
2. Run build
3. Deploy to production
4. Update DNS

**Option 2: Deploy via Vercel CLI**

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy to production
vercel --prod
```

#### 3.2 Monitor Deployment

1. Watch build logs in Vercel Dashboard
2. Check for build errors
3. Verify deployment completes successfully
4. Check deployment URL

### 4. Post-Deployment Verification

#### 4.1 Smoke Tests

Run critical path tests:

```bash
# Test homepage
curl -I https://your-domain.com

# Test API endpoints
curl https://your-domain.com/api/geographic/gs-divisions

# Test authentication
curl -X POST https://your-domain.com/api/donations \
  -H "Content-Type: application/json" \
  -d '{"donor_name":"Test","donor_contact":"+94771234567","item_type":"Food","quantity":100,"gs_division_id":1}'
```

#### 4.2 Manual Testing

Test critical flows:
- [ ] Homepage loads
- [ ] Dashboard displays data
- [ ] Donation submission works
- [ ] Request submission works
- [ ] Coordinator login works
- [ ] Admin login works
- [ ] Real-time updates work
- [ ] Mobile view works
- [ ] PWA installs correctly

#### 4.3 Performance Verification

```bash
# Run Lighthouse audit
npm run test:lighthouse

# Check Core Web Vitals
# Visit: https://pagespeed.web.dev/
# Enter: https://your-domain.com
```

#### 4.4 Security Verification

```bash
# Run security headers check
curl -I https://your-domain.com | grep -E "X-Frame-Options|X-Content-Type-Options|Strict-Transport-Security"

# Verify SSL
openssl s_client -connect your-domain.com:443 -servername your-domain.com
```

### 5. Configure Production Monitoring

#### 5.1 Vercel Analytics

Already enabled automatically. Verify:
1. Go to Vercel Dashboard → Analytics
2. Check data is being collected
3. Review Core Web Vitals

#### 5.2 Sentry

1. Go to Sentry Dashboard
2. Verify events are being received
3. Set up alert rules (see monitoring/README.md)
4. Configure integrations (Slack, email)

#### 5.3 Supabase Monitoring

1. Go to Supabase Dashboard → Reports
2. Review metrics
3. Set up webhooks for alerts
4. Configure log retention

### 6. Set Up Continuous Deployment

#### 6.1 Configure Branch Deployments

In Vercel Project Settings → Git:

- **Production Branch**: `main`
- **Preview Branches**: All branches
- **Automatic Deployments**: Enabled

#### 6.2 Configure Deployment Protection

In Vercel Project Settings → Deployment Protection:

- **Vercel Authentication**: Enabled for preview deployments
- **Password Protection**: Optional for staging

#### 6.3 Set Up GitHub Actions (Optional)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run lint
      - run: npm run type-check
      - run: npm run test:e2e

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

### 7. Database Maintenance

#### 7.1 Set Up Automated Backups

```sql
-- Create backup function
CREATE OR REPLACE FUNCTION backup_database()
RETURNS void AS $$
BEGIN
  -- Supabase handles this automatically
  -- Just verify backups are running
  RAISE NOTICE 'Backup verification';
END;
$$ LANGUAGE plpgsql;
```

#### 7.2 Monitor Database Performance

```sql
-- Create monitoring views
CREATE VIEW slow_queries AS
SELECT
  query,
  mean_exec_time,
  calls,
  total_exec_time
FROM pg_stat_statements
WHERE mean_exec_time > 1000
ORDER BY mean_exec_time DESC;

-- Check table sizes
CREATE VIEW table_sizes AS
SELECT
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

### 8. Rollback Procedures

#### 8.1 Instant Rollback (Vercel)

If deployment has issues:

```bash
# Via Vercel Dashboard
1. Go to Deployments
2. Find previous working deployment
3. Click "..." menu
4. Click "Promote to Production"

# Via CLI
vercel rollback
```

#### 8.2 Database Rollback

If database migration fails:

```bash
# Restore from backup
supabase db restore --backup-id <backup-id>

# Or use PITR
# In Supabase Dashboard → Database → Backups
# Select point in time to restore
```

### 9. Scaling Considerations

#### 9.1 Vercel Scaling

Vercel automatically scales:
- Edge functions scale to zero
- CDN handles global traffic
- No configuration needed

#### 9.2 Supabase Scaling

Monitor and scale as needed:

**Database:**
- Start with: Small (2 CPU, 1GB RAM)
- Scale to: Medium (4 CPU, 8GB RAM) at 1000+ concurrent users
- Scale to: Large (8 CPU, 32GB RAM) at 5000+ concurrent users

**Connection Pooling:**
- Enable PgBouncer for connection pooling
- Configure in Supabase Dashboard → Database → Connection Pooling

**Read Replicas:**
- Add read replicas for read-heavy workloads
- Configure in Supabase Dashboard → Database → Replication

### 10. Production Checklist

#### Pre-Deployment
- [ ] All tests passing
- [ ] Code reviewed and approved
- [ ] Database migrations tested
- [ ] Environment variables configured
- [ ] Monitoring set up
- [ ] Backup strategy in place
- [ ] Rollback plan documented
- [ ] Team notified of deployment

#### During Deployment
- [ ] Monitor build logs
- [ ] Watch for errors
- [ ] Verify deployment completes
- [ ] Check deployment URL

#### Post-Deployment
- [ ] Run smoke tests
- [ ] Test critical flows
- [ ] Verify performance
- [ ] Check security headers
- [ ] Monitor error rates
- [ ] Verify monitoring data
- [ ] Update documentation
- [ ] Notify team of completion

### 11. Maintenance Windows

Schedule regular maintenance:

**Weekly:**
- Review error logs
- Check performance metrics
- Update dependencies (if needed)

**Monthly:**
- Database maintenance (VACUUM, ANALYZE)
- Review and optimize slow queries
- Update documentation

**Quarterly:**
- Security audit
- Performance review
- Capacity planning
- Disaster recovery drill

## Troubleshooting

### Build Fails

**Check:**
- Build logs in Vercel Dashboard
- TypeScript errors
- Missing environment variables
- Dependency issues

**Fix:**
```bash
# Test build locally
npm run build

# Check for errors
npm run type-check
npm run lint
```

### Database Connection Fails

**Check:**
- Supabase project status
- Environment variables
- Network connectivity
- RLS policies

**Fix:**
```bash
# Test connection
psql -h your-db-host -U postgres -d postgres

# Check Supabase status
# Visit: https://status.supabase.com/
```

### High Error Rate

**Check:**
- Sentry dashboard
- Vercel logs
- Supabase logs

**Fix:**
- Identify error pattern
- Roll back if critical
- Deploy fix
- Monitor resolution

### Slow Performance

**Check:**
- Vercel Analytics
- Lighthouse scores
- Database query performance

**Fix:**
- Optimize slow queries
- Add database indexes
- Implement caching
- Optimize images

## Support

### Vercel Support
- Dashboard: https://vercel.com/support
- Email: support@vercel.com
- Status: https://www.vercel-status.com/

### Supabase Support
- Dashboard: https://supabase.com/dashboard/support
- Email: support@supabase.io
- Status: https://status.supabase.com/

### Emergency Contacts

Document your team's emergency contacts:
- On-call engineer: [phone/email]
- Team lead: [phone/email]
- DevOps: [phone/email]

## Resources

- [Vercel Deployment Documentation](https://vercel.com/docs/deployments/overview)
- [Supabase Production Checklist](https://supabase.com/docs/guides/platform/going-into-prod)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
- [PostgreSQL Performance Tuning](https://wiki.postgresql.org/wiki/Performance_Optimization)
