# Security Testing Guide

This directory contains security testing configurations and scripts for the Flood Relief Platform.

## Test Coverage

### 1. RLS Policy Enforcement Tests
### 2. Authentication Bypass Tests
### 3. Authorization Boundary Tests
### 4. OWASP ZAP Security Scanning

## Prerequisites

### For RLS Tests

Install Playwright and Supabase client:
```bash
npm install -D @playwright/test
npm install @supabase/supabase-js
```

### For OWASP ZAP

Install Docker:
- **macOS**: [Docker Desktop](https://www.docker.com/products/docker-desktop)
- **Linux**: `sudo apt-get install docker.io`
- **Windows**: [Docker Desktop](https://www.docker.com/products/docker-desktop)

## Running Security Tests

### 1. RLS Policy Tests

Test Row Level Security policy enforcement:

```bash
npm run test:security:rls
```

**What it tests:**
- Public read access to all public tables
- Anonymous write access to donations and requests
- Prevention of unauthorized writes to protected tables
- Prevention of unauthorized updates to existing records
- Protection of sensitive tables (audit_logs, coordinator_areas)

**Expected results:**
- ✓ Public can read needs, donations, requests, collection points, dispatches
- ✓ Anonymous users can submit donations and requests
- ✗ Anonymous users cannot create needs, collection points, or dispatches
- ✗ Anonymous users cannot verify donations or update request status
- ✗ Anonymous users cannot read audit logs or coordinator areas

### 2. Authentication Tests

Test authentication bypass attempts:

```bash
npm run test:security:auth
```

**What it tests:**
- Invalid JWT rejection
- Coordinator dashboard access without login
- Admin dashboard access without login
- Session management
- Token expiration

### 3. Authorization Tests

Test authorization boundaries:

```bash
npm run test:security:authz
```

**What it tests:**
- Coordinators can only access assigned areas
- Coordinators cannot access admin functions
- Area-based access control
- Role-based access control

### 4. OWASP ZAP Scan

Run comprehensive security scan:

```bash
./security/run-zap-scan.sh
```

Or manually:

```bash
# Start application
npm run build
npm start

# Run ZAP scan
docker run --rm \
    --network="host" \
    -v "$(pwd)/security:/zap/wrk:rw" \
    ghcr.io/zaproxy/zaproxy:stable \
    zap-baseline.py \
    -t http://localhost:3000 \
    -r zap-reports/zap-baseline-report.html
```

**What it tests:**
- SQL Injection
- Cross-Site Scripting (XSS)
- Cross-Site Request Forgery (CSRF)
- Security Headers
- Cookie Security
- SSL/TLS Configuration
- Authentication Weaknesses
- Session Management
- Information Disclosure
- And 100+ other OWASP vulnerabilities

## Test Environment Setup

### 1. Create Test Accounts

Create test accounts in Supabase:

**Coordinator Account:**
```sql
-- In Supabase SQL Editor
INSERT INTO auth.users (email, encrypted_password, email_confirmed_at)
VALUES ('coordinator@example.com', crypt('testpass123', gen_salt('bf')), now());

-- Assign coordinator role and areas
INSERT INTO coordinator_areas (user_id, gs_division_id)
VALUES ((SELECT id FROM auth.users WHERE email = 'coordinator@example.com'), 1);
```

**Admin Account:**
```sql
INSERT INTO auth.users (email, encrypted_password, email_confirmed_at, raw_user_meta_data)
VALUES (
  'admin@example.com',
  crypt('adminpass123', gen_salt('bf')),
  now(),
  '{"role": "super_admin"}'::jsonb
);
```

### 2. Set Environment Variables

Create `.env.test`:

```bash
# Test Accounts
TEST_COORDINATOR_EMAIL=coordinator@example.com
TEST_COORDINATOR_PASSWORD=testpass123
TEST_ADMIN_EMAIL=admin@example.com
TEST_ADMIN_PASSWORD=adminpass123

# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Security Requirements Coverage

### Requirements 13.1-13.5 (Authentication and Authorization)

- **13.1**: Coordinator account management ✓
- **13.2**: Credential verification ✓
- **13.3**: Area-based access control ✓
- **13.4**: Account deactivation ✓
- **13.5**: Unauthenticated write rejection ✓

### Requirements 17.1-17.5 (Data Integrity)

- **17.1**: Stock verification before dispatch ✓
- **17.2**: Non-negative stock quantities ✓
- **17.3**: Delivery proof requirement ✓
- **17.4**: Concurrent update handling ✓
- **17.5**: Validation error handling ✓

## Common Security Issues to Check

### 1. SQL Injection

**Test manually:**
```bash
# Try SQL injection in donation form
curl -X POST http://localhost:3000/api/donations \
  -H "Content-Type: application/json" \
  -d '{"donor_name": "Test'; DROP TABLE donations;--", "donor_contact": "+94771234567", "item_type": "Food", "quantity": 100, "gs_division_id": 1}'
```

**Expected:** Request should be rejected or sanitized

### 2. XSS (Cross-Site Scripting)

**Test manually:**
```bash
# Try XSS in donation form
curl -X POST http://localhost:3000/api/donations \
  -H "Content-Type: application/json" \
  -d '{"donor_name": "<script>alert(\"XSS\")</script>", "donor_contact": "+94771234567", "item_type": "Food", "quantity": 100, "gs_division_id": 1}'
```

**Expected:** Script tags should be escaped or sanitized

### 3. Authentication Bypass

**Test manually:**
```bash
# Try to access coordinator API without auth
curl http://localhost:3000/api/coordinator/needs
```

**Expected:** 401 Unauthorized

### 4. Authorization Bypass

**Test manually:**
```bash
# Try to access admin API with coordinator token
curl http://localhost:3000/api/admin/coordinators \
  -H "Authorization: Bearer <coordinator_token>"
```

**Expected:** 403 Forbidden

### 5. CSRF (Cross-Site Request Forgery)

**Check:**
- Forms should have CSRF tokens
- State-changing operations should verify origin
- SameSite cookie attribute should be set

### 6. Security Headers

**Check with curl:**
```bash
curl -I http://localhost:3000
```

**Expected headers:**
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: geolocation=(), microphone=(), camera=()`
- `Content-Security-Policy: ...`

## Interpreting Results

### RLS Test Results

**Pass criteria:**
- All public read tests pass
- All anonymous write tests pass for donations/requests
- All unauthorized write tests fail (as expected)
- All sensitive table access tests fail (as expected)

### ZAP Scan Results

**Risk levels:**
- **High**: Critical vulnerabilities, fix immediately
- **Medium**: Important vulnerabilities, fix soon
- **Low**: Minor issues, fix when possible
- **Informational**: Best practices, consider implementing

**Common findings:**
- Missing security headers (Low)
- Cookie without SameSite attribute (Medium)
- Timestamp disclosure (Informational)
- X-Frame-Options not set (Low)

## Fixing Common Issues

### 1. Missing Security Headers

Add to `next.config.js`:

```javascript
async headers() {
  return [
    {
      source: '/:path*',
      headers: [
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'geolocation=(), microphone=(), camera=()' },
      ],
    },
  ]
}
```

### 2. RLS Policy Issues

Review and update policies in Supabase:

```sql
-- Example: Fix overly permissive policy
DROP POLICY IF EXISTS "old_policy" ON needs;

CREATE POLICY "coordinators_can_create_needs_in_assigned_areas"
ON needs FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM coordinator_areas
    WHERE user_id = auth.uid()
    AND (gs_division_id = needs.gs_division_id OR ds_division_id = needs.ds_division_id)
  )
);
```

### 3. Input Validation

Ensure all inputs are validated:

```typescript
// Use Zod schemas
const donationSchema = z.object({
  donor_name: z.string().min(1).max(200),
  donor_contact: z.string().regex(/^\+94\d{9}$/),
  item_type: z.string().min(1).max(100),
  quantity: z.number().int().positive().max(1000000),
})
```

## CI/CD Integration

Add to your CI pipeline:

```yaml
- name: Security Tests
  run: |
    npm run build
    npm start &
    sleep 10
    npm run test:security:rls
    npm run test:security:auth
    ./security/run-zap-scan.sh
```

## Monitoring in Production

### 1. Set up Sentry

Monitor for security-related errors:
- Authentication failures
- Authorization failures
- Suspicious activity patterns

### 2. Set up Supabase Monitoring

Monitor:
- Failed authentication attempts
- RLS policy violations
- Unusual query patterns

### 3. Set up Alerts

Alert on:
- Multiple failed login attempts
- Unauthorized access attempts
- Unusual data access patterns
- Security header violations

## Best Practices

1. **Run security tests regularly**: Weekly or before releases
2. **Keep dependencies updated**: Run `npm audit` regularly
3. **Review RLS policies**: Ensure they match requirements
4. **Test with real scenarios**: Use realistic attack vectors
5. **Document findings**: Track and fix all security issues
6. **Penetration testing**: Consider professional pen testing
7. **Security training**: Keep team updated on security best practices

## Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Supabase Security Best Practices](https://supabase.com/docs/guides/auth/row-level-security)
- [Next.js Security Headers](https://nextjs.org/docs/advanced-features/security-headers)
- [OWASP ZAP Documentation](https://www.zaproxy.org/docs/)

## Troubleshooting

### ZAP Scan Fails

- Ensure Docker is running
- Ensure application is accessible on localhost:3000
- Check Docker network settings
- Review ZAP logs in security/zap-reports/

### RLS Tests Fail

- Verify Supabase connection
- Check RLS policies in Supabase dashboard
- Ensure test accounts exist
- Review Supabase logs

### Authentication Tests Fail

- Verify test credentials
- Check Supabase Auth configuration
- Ensure JWT tokens are valid
- Review session management
