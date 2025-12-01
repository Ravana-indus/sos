# Pre-Deployment Checklist

Use this checklist before every production deployment.

## Code Quality

- [ ] All code reviewed and approved
- [ ] No console.log or debug statements in production code
- [ ] All TypeScript errors resolved
- [ ] ESLint passes with no errors
- [ ] Prettier formatting applied
- [ ] No TODO comments for critical features
- [ ] Code comments are clear and up-to-date

## Testing

- [ ] All unit tests pass
- [ ] All integration tests pass
- [ ] All e2e tests pass (`npm run test:e2e`)
- [ ] Performance tests pass (`npm run test:perf`)
- [ ] Security tests pass (`npm run test:security`)
- [ ] Manual testing completed for critical flows
- [ ] Mobile testing completed on real devices
- [ ] Cross-browser testing completed

## Database

- [ ] All migrations tested in staging
- [ ] Migration rollback tested
- [ ] RLS policies verified
- [ ] Database indexes optimized
- [ ] Seed data prepared (if needed)
- [ ] Backup verified and tested
- [ ] Connection pool configured

## Environment Configuration

- [ ] Production environment variables documented
- [ ] Supabase production credentials configured
- [ ] Sentry DSN configured
- [ ] All API keys secured
- [ ] No development credentials in production
- [ ] Environment variables match .env.example

## Security

- [ ] Security headers configured
- [ ] HTTPS enforced
- [ ] CORS configured correctly
- [ ] Rate limiting implemented
- [ ] Input validation on all forms
- [ ] SQL injection prevention verified
- [ ] XSS prevention verified
- [ ] CSRF protection enabled
- [ ] Authentication tested
- [ ] Authorization boundaries tested

## Performance

- [ ] Lighthouse score > 90 for performance
- [ ] Core Web Vitals meet targets
  - [ ] LCP < 2.5s
  - [ ] FID < 100ms
  - [ ] CLS < 0.1
- [ ] Images optimized
- [ ] Code splitting implemented
- [ ] Lazy loading configured
- [ ] Bundle size optimized
- [ ] Database queries optimized

## Monitoring

- [ ] Vercel Analytics enabled
- [ ] Sentry configured and tested
- [ ] Supabase monitoring configured
- [ ] Alert rules configured
- [ ] Alert channels tested (email, Slack)
- [ ] Error tracking verified
- [ ] Performance monitoring verified

## Documentation

- [ ] README.md updated
- [ ] API documentation updated
- [ ] Deployment guide reviewed
- [ ] Environment variables documented
- [ ] Architecture diagrams updated
- [ ] Runbooks updated
- [ ] Changelog updated

## Deployment Plan

- [ ] Deployment time scheduled
- [ ] Team notified of deployment
- [ ] Maintenance window communicated (if needed)
- [ ] Rollback plan documented
- [ ] On-call engineer assigned
- [ ] Stakeholders notified

## Post-Deployment Plan

- [ ] Smoke tests prepared
- [ ] Monitoring dashboard ready
- [ ] Team available for support
- [ ] Communication channels ready
- [ ] Rollback procedure reviewed

## Compliance

- [ ] Privacy policy updated (if needed)
- [ ] Terms of service updated (if needed)
- [ ] Data retention policy followed
- [ ] Accessibility standards met (WCAG AA)
- [ ] Multi-language support verified

## Backup and Recovery

- [ ] Database backup verified
- [ ] Backup restore tested
- [ ] Point-in-time recovery configured
- [ ] Disaster recovery plan reviewed
- [ ] Data retention policy configured

## Final Checks

- [ ] Build succeeds locally
- [ ] Build succeeds in CI/CD
- [ ] No breaking changes
- [ ] Feature flags configured (if used)
- [ ] Gradual rollout plan (if needed)
- [ ] All team members briefed

## Sign-Off

- [ ] Developer: _________________ Date: _______
- [ ] Code Reviewer: _____________ Date: _______
- [ ] QA: _______________________ Date: _______
- [ ] DevOps: ___________________ Date: _______
- [ ] Product Owner: ____________ Date: _______

## Notes

Add any additional notes or concerns:

---

## Deployment Approval

Approved by: _________________ Date: _______

Deployment scheduled for: _________________

Expected duration: _________________

Rollback trigger: _________________
