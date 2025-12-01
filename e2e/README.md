# End-to-End Testing Guide

This directory contains comprehensive end-to-end tests for the Flood Relief Platform using Playwright.

## Test Coverage

### 1. Donation Flow (`donation-flow.spec.ts`)
- Complete donation submission
- Form validation
- Anonymous donations
- Delivery proof upload

### 2. Request Flow (`request-flow.spec.ts`)
- Help request submission (multi-step wizard)
- Request tracking
- Form validation
- Tracking code management

### 3. Coordinator Workflows (`coordinator-workflows.spec.ts`)
- Need management (create, update, delete)
- Donation verification
- Collection point management
- Stock management
- Dispatch creation
- Request status updates
- Request notes

### 4. Admin Workflows (`admin-workflows.spec.ts`)
- Coordinator account management
- Area assignment
- Audit log viewing and filtering
- Audit log export

### 5. Real-Time Updates (`realtime-updates.spec.ts`)
- Multi-client donation updates
- Multi-client request updates
- Collection point stock updates
- Dispatch status updates

### 6. Mobile Device Testing (`mobile-device.spec.ts`)
- Mobile-optimized layout
- Touch gestures (swipe, pull-to-refresh)
- Native mobile inputs
- Camera capture
- Touch target sizes
- Bottom sheets
- Floating action buttons
- Mobile performance

## Running Tests

### Prerequisites

1. Set up environment variables:
```bash
export TEST_COORDINATOR_EMAIL="coordinator@example.com"
export TEST_COORDINATOR_PASSWORD="secure_password"
export TEST_ADMIN_EMAIL="admin@example.com"
export TEST_ADMIN_PASSWORD="secure_password"
```

2. Ensure the development server is running or tests will start it automatically.

3. Ensure Supabase is configured and accessible.

### Run All Tests

```bash
npm run test:e2e
```

### Run Tests in UI Mode

```bash
npm run test:e2e:ui
```

### Run Tests in Headed Mode (see browser)

```bash
npm run test:e2e:headed
```

### Run Specific Test File

```bash
npx playwright test e2e/donation-flow.spec.ts
```

### Run Tests on Specific Device

```bash
npx playwright test --project=mobile
```

### View Test Report

```bash
npm run test:e2e:report
```

## Test Environment

Tests run against:
- **Base URL**: `http://localhost:3000` (configurable via `PLAYWRIGHT_TEST_BASE_URL`)
- **Browsers**: Chromium (desktop and mobile)
- **Mobile Device**: iPhone 13 emulation

## Test Data

### Required Test Accounts

You need to create test accounts in Supabase:

1. **Coordinator Account**:
   - Email: Set in `TEST_COORDINATOR_EMAIL`
   - Password: Set in `TEST_COORDINATOR_PASSWORD`
   - Role: coordinator
   - Assigned areas: At least one GS division

2. **Admin Account**:
   - Email: Set in `TEST_ADMIN_EMAIL`
   - Password: Set in `TEST_ADMIN_PASSWORD`
   - Role: super_admin

### Test Fixtures

Place test files in `e2e/fixtures/`:
- `test-image.jpg`: Sample image for delivery proof upload tests

## CI/CD Integration

Tests are configured for CI environments:
- Retries: 2 attempts on failure
- Workers: 1 (sequential execution)
- Screenshots: Captured on failure
- Traces: Captured on first retry

## Troubleshooting

### Tests Fail to Start

- Ensure development server is accessible
- Check Supabase connection
- Verify environment variables are set

### Authentication Tests Fail

- Verify test accounts exist in Supabase
- Check credentials in environment variables
- Ensure RLS policies allow test operations

### Real-Time Tests Fail

- Verify Supabase Realtime is enabled
- Check network connectivity
- Increase timeout values if needed

### Mobile Tests Fail

- Ensure mobile viewport is properly configured
- Check touch gesture implementations
- Verify responsive CSS is working

## Best Practices

1. **Isolation**: Each test should be independent
2. **Cleanup**: Tests should clean up created data (future enhancement)
3. **Selectors**: Use `data-testid` attributes for stable selectors
4. **Waits**: Use explicit waits with timeouts
5. **Assertions**: Use Playwright's built-in assertions
6. **Screenshots**: Captured automatically on failure

## Future Enhancements

- [ ] Add test data cleanup after each test
- [ ] Add visual regression testing
- [ ] Add accessibility testing with axe-core
- [ ] Add performance metrics collection
- [ ] Add test coverage reporting
- [ ] Add database seeding for consistent test data
