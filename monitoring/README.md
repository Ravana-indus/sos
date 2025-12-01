# Monitoring and Alerting Guide

This guide covers the monitoring and alerting setup for the Flood Relief Platform.

## Monitoring Stack

### 1. Vercel Analytics
- Real User Monitoring (RUM)
- Web Vitals tracking
- Page performance metrics
- User journey analytics

### 2. Sentry
- Error tracking
- Performance monitoring
- Session replay
- Release tracking

### 3. Supabase Monitoring
- Database performance
- API usage
- Realtime connections
- Storage usage

## Setup Instructions

### 1. Vercel Analytics

Vercel Analytics is automatically enabled for all Vercel deployments.

**Configuration:**

Already integrated in `app/layout.tsx` and `app/[locale]/layout.tsx`:

```typescript
import { Analytics } from '@vercel/analytics/react'

// In your layout
<Analytics />
```

**Access Dashboard:**
1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Select your project
3. Click "Analytics" tab

**Metrics Tracked:**
- Page views
- Unique visitors
- Top pages
- Top referrers
- Devices and browsers
- Geographic distribution
- Core Web Vitals (LCP, FID, CLS)

### 2. Sentry Setup

**Step 1: Create Sentry Project**

1. Go to [Sentry.io](https://sentry.io)
2. Create account or sign in
3. Create new project
4. Select "Next.js" as platform
5. Copy your DSN

**Step 2: Configure Environment Variables**

Add to `.env.local`:

```bash
NEXT_PUBLIC_SENTRY_DSN=https://your-dsn@sentry.io/project-id
SENTRY_AUTH_TOKEN=your-auth-token
SENTRY_ORG=your-org-name
SENTRY_PROJECT=your-project-name
```

**Step 3: Verify Configuration**

Sentry is already configured in:
- `sentry.client.config.ts` - Client-side error tracking
- `sentry.server.config.ts` - Server-side error tracking
- `sentry.edge.config.ts` - Edge runtime error tracking

**Step 4: Test Sentry**

Create a test error:

```typescript
// In any component
<button onClick={() => {
  throw new Error('Sentry test error')
}}>
  Test Sentry
</button>
```

**Access Dashboard:**
1. Go to [Sentry Dashboard](https://sentry.io)
2. Select your project
3. View errors, performance, and replays

**Features Enabled:**
- Error tracking with stack traces
- Performance monitoring (10% sample rate in production)
- Session replay (10% of sessions, 100% of errors)
- Release tracking
- Source maps for debugging

### 3. Supabase Monitoring

**Access Dashboard:**
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Click "Reports" tab

**Metrics Available:**
- Database size and growth
- API requests per second
- Database connections
- Realtime connections
- Storage usage
- Auth users

**Set Up Alerts:**

1. Go to Project Settings → Integrations
2. Configure webhooks for:
   - Database size threshold
   - API rate limit warnings
   - Connection pool exhaustion
   - Storage quota warnings

## Alert Configuration

### Critical Alerts (Immediate Response)

**1. Application Down**
- **Trigger**: 5xx errors > 5% for 5 minutes
- **Channel**: Email, SMS, Slack
- **Action**: Check Vercel deployment, database connection

**2. Database Connection Failure**
- **Trigger**: Database connection errors > 10 in 1 minute
- **Channel**: Email, Slack
- **Action**: Check Supabase status, connection pool

**3. Authentication Failures**
- **Trigger**: Auth errors > 50 in 5 minutes
- **Channel**: Email, Slack
- **Action**: Check Supabase Auth, RLS policies

**4. High Error Rate**
- **Trigger**: Client errors > 10% for 10 minutes
- **Channel**: Email, Slack
- **Action**: Check Sentry for error details

### Warning Alerts (Monitor and Plan)

**1. Slow Performance**
- **Trigger**: P95 response time > 3s for 15 minutes
- **Channel**: Slack
- **Action**: Review slow queries, optimize code

**2. High Database Load**
- **Trigger**: Database CPU > 80% for 10 minutes
- **Channel**: Slack
- **Action**: Review query performance, consider scaling

**3. Storage Quota**
- **Trigger**: Storage > 80% of quota
- **Channel**: Email, Slack
- **Action**: Clean up old files, upgrade plan

**4. API Rate Limiting**
- **Trigger**: Rate limit errors > 100 in 5 minutes
- **Channel**: Slack
- **Action**: Review API usage, implement caching

### Informational Alerts (Track Trends)

**1. High Traffic**
- **Trigger**: Requests > 1000/minute
- **Channel**: Slack
- **Action**: Monitor performance, prepare for scaling

**2. New User Signups**
- **Trigger**: Coordinators created > 10 in 1 hour
- **Channel**: Slack
- **Action**: Monitor for abuse, verify legitimacy

## Sentry Alert Rules

Configure in Sentry Dashboard → Alerts:

**1. High Error Volume**
```
IF number of events is more than 100
IN 1 hour
THEN send notification to #alerts
```

**2. New Error Type**
```
IF a new issue is created
THEN send notification to #alerts
```

**3. Performance Degradation**
```
IF p95 transaction duration is more than 3000ms
IN 15 minutes
THEN send notification to #performance
```

**4. High Error Rate**
```
IF error rate is more than 5%
IN 10 minutes
THEN send notification to #critical
```

## Supabase Alert Configuration

### Database Alerts

**1. Connection Pool Exhaustion**
```sql
-- Create function to check connection count
CREATE OR REPLACE FUNCTION check_connection_count()
RETURNS void AS $$
DECLARE
  conn_count INTEGER;
BEGIN
  SELECT count(*) INTO conn_count
  FROM pg_stat_activity
  WHERE state = 'active';
  
  IF conn_count > 80 THEN
    -- Trigger alert (implement webhook)
    RAISE WARNING 'High connection count: %', conn_count;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Schedule check every minute
SELECT cron.schedule('check-connections', '* * * * *', 'SELECT check_connection_count()');
```

**2. Slow Query Alert**
```sql
-- Log slow queries
ALTER DATABASE postgres SET log_min_duration_statement = 1000; -- 1 second

-- Monitor pg_stat_statements
SELECT query, mean_exec_time, calls
FROM pg_stat_statements
WHERE mean_exec_time > 1000
ORDER BY mean_exec_time DESC
LIMIT 10;
```

### Realtime Alerts

Monitor Realtime connection count:

```typescript
// In your monitoring dashboard
const { data } = await supabase
  .from('_realtime')
  .select('*')

if (data.length > 1000) {
  // Alert: High Realtime connection count
}
```

## Monitoring Dashboards

### 1. Vercel Dashboard

**Key Metrics:**
- Deployment status
- Build times
- Function invocations
- Bandwidth usage
- Core Web Vitals

**Access:** https://vercel.com/dashboard/[project]/analytics

### 2. Sentry Dashboard

**Key Metrics:**
- Error count and trends
- Error distribution by page
- Performance metrics
- User impact
- Release health

**Access:** https://sentry.io/organizations/[org]/issues/

### 3. Supabase Dashboard

**Key Metrics:**
- Database size
- API requests
- Active connections
- Storage usage
- Auth users

**Access:** https://supabase.com/dashboard/project/[project]/reports

### 4. Custom Monitoring Dashboard

Create a custom dashboard using the monitoring data:

```typescript
// lib/monitoring/dashboard.ts
export async function getMonitoringMetrics() {
  const [
    errorCount,
    performanceMetrics,
    databaseMetrics,
  ] = await Promise.all([
    getSentryErrorCount(),
    getVercelPerformanceMetrics(),
    getSupabaseMetrics(),
  ])

  return {
    errors: errorCount,
    performance: performanceMetrics,
    database: databaseMetrics,
  }
}
```

## Alert Thresholds

### Performance Thresholds

Based on Requirements 19.1-19.5:

| Metric | Target | Warning | Critical |
|--------|--------|---------|----------|
| Dashboard Load (3G) | <3s | >3s | >5s |
| Navigation Time | <1s | >1s | >2s |
| Donation Submission | <2s | >2s | >4s |
| List Rendering (100 items) | <1s | >1s | >2s |
| Response Time (1000 users) | <3s | >3s | >5s |

### Error Rate Thresholds

| Metric | Target | Warning | Critical |
|--------|--------|---------|----------|
| 5xx Errors | <0.1% | >0.1% | >1% |
| 4xx Errors | <5% | >5% | >10% |
| Client Errors | <1% | >1% | >5% |
| Database Errors | <0.1% | >0.1% | >1% |

### Resource Thresholds

| Metric | Target | Warning | Critical |
|--------|--------|---------|----------|
| Database CPU | <50% | >70% | >90% |
| Database Memory | <60% | >80% | >95% |
| Database Connections | <50 | >70 | >90 |
| Storage Usage | <70% | >80% | >95% |

## Incident Response

### 1. Critical Incident (P0)

**Examples:**
- Application completely down
- Database unavailable
- Authentication broken

**Response:**
1. Acknowledge alert immediately
2. Check Vercel deployment status
3. Check Supabase status page
4. Review Sentry for errors
5. Roll back if recent deployment
6. Notify team and stakeholders
7. Post-mortem after resolution

### 2. High Priority (P1)

**Examples:**
- High error rate
- Slow performance
- Partial feature outage

**Response:**
1. Acknowledge within 15 minutes
2. Investigate root cause
3. Implement fix or workaround
4. Monitor for resolution
5. Document incident

### 3. Medium Priority (P2)

**Examples:**
- Intermittent errors
- Performance degradation
- Non-critical feature issues

**Response:**
1. Acknowledge within 1 hour
2. Create ticket for investigation
3. Schedule fix in next sprint
4. Monitor trends

## Best Practices

### 1. Regular Reviews

- **Daily**: Check error trends in Sentry
- **Weekly**: Review performance metrics
- **Monthly**: Analyze user behavior and trends
- **Quarterly**: Review and adjust alert thresholds

### 2. Alert Fatigue Prevention

- Set appropriate thresholds
- Use alert grouping
- Implement alert suppression during maintenance
- Regular alert rule review

### 3. Documentation

- Document all alert responses
- Maintain runbooks for common issues
- Update thresholds based on experience
- Share learnings with team

### 4. Testing

- Test alerts regularly
- Verify notification channels
- Practice incident response
- Update contact information

## Monitoring Checklist

### Daily
- [ ] Check Sentry for new errors
- [ ] Review Vercel deployment status
- [ ] Check Supabase health metrics

### Weekly
- [ ] Review performance trends
- [ ] Analyze error patterns
- [ ] Check resource usage trends
- [ ] Review alert effectiveness

### Monthly
- [ ] Analyze user behavior
- [ ] Review and adjust thresholds
- [ ] Update alert rules
- [ ] Conduct incident review

### Quarterly
- [ ] Review monitoring strategy
- [ ] Update documentation
- [ ] Conduct disaster recovery drill
- [ ] Review and renew monitoring services

## Resources

- [Vercel Analytics Documentation](https://vercel.com/docs/analytics)
- [Sentry Documentation](https://docs.sentry.io/)
- [Supabase Monitoring](https://supabase.com/docs/guides/platform/metrics)
- [Next.js Monitoring](https://nextjs.org/docs/advanced-features/measuring-performance)

## Support Contacts

### Vercel Support
- Email: support@vercel.com
- Status: https://www.vercel-status.com/

### Sentry Support
- Email: support@sentry.io
- Status: https://status.sentry.io/

### Supabase Support
- Email: support@supabase.io
- Status: https://status.supabase.com/
