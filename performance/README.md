# Performance Testing Guide

This directory contains performance testing configurations and scripts for the Flood Relief Platform.

## Test Types

### 1. Lighthouse Audits

Lighthouse tests measure web performance, accessibility, best practices, and SEO.

#### Desktop Testing

```bash
npm run test:lighthouse
```

Runs Lighthouse audits on desktop with the following thresholds:
- Performance: ≥90
- Accessibility: ≥90
- Best Practices: ≥90
- SEO: ≥90
- First Contentful Paint: ≤2s
- Largest Contentful Paint: ≤3s

#### Mobile Testing (3G Network)

```bash
npm run test:lighthouse:mobile
```

Simulates 3G network conditions:
- RTT: 150ms
- Throughput: 1.6 Mbps
- CPU Slowdown: 4x

Thresholds (relaxed for mobile):
- Performance: ≥70
- First Contentful Paint: ≤3s
- Largest Contentful Paint: ≤4s

### 2. Load Testing with k6

k6 is used for load and stress testing with concurrent users.

#### Prerequisites

Install k6:

**macOS:**
```bash
brew install k6
```

**Linux:**
```bash
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update
sudo apt-get install k6
```

**Windows:**
```bash
choco install k6
```

#### Load Test (1000 Concurrent Users)

```bash
npm run test:load
```

Test stages:
1. Ramp up to 100 users (2 min)
2. Stay at 100 users (5 min)
3. Ramp up to 500 users (2 min)
4. Stay at 500 users (5 min)
5. Ramp up to 1000 users (2 min)
6. Stay at 1000 users (5 min)
7. Ramp down to 0 (2 min)

**Total duration:** ~23 minutes

Thresholds:
- 95% of requests < 3s
- Error rate < 1%

#### Spike Test

```bash
npm run test:spike
```

Tests system behavior under sudden traffic spike:
1. Warm up to 100 users (1 min)
2. Spike to 1000 users (30 sec)
3. Stay at 1000 users (3 min)
4. Scale down to 100 (1 min)
5. Recovery (1 min)

**Total duration:** ~6.5 minutes

#### Custom Load Test

```bash
k6 run --vus 500 --duration 5m performance/k6-load-test.js
```

Options:
- `--vus`: Number of virtual users
- `--duration`: Test duration
- `--iterations`: Number of iterations per VU

## Test Scenarios

### Load Test Scenarios

The load test simulates realistic user behavior:

1. **Homepage Load** - User visits homepage
2. **Dashboard View** - User navigates to dashboard
3. **API Data Fetch** - User loads GS division data
4. **Donation Submission** - User submits donation
5. **Request Submission** - User submits help request
6. **Data Export** - User exports data

### Performance Metrics

#### Key Metrics Tracked

- **Response Time**: Time to first byte and total request duration
- **Throughput**: Requests per second
- **Error Rate**: Percentage of failed requests
- **Resource Usage**: CPU, memory, network
- **Core Web Vitals**:
  - First Contentful Paint (FCP)
  - Largest Contentful Paint (LCP)
  - Cumulative Layout Shift (CLS)
  - Total Blocking Time (TBT)
  - Speed Index

## Running Tests

### Prerequisites

1. Start the application:
```bash
npm run build
npm start
```

2. Ensure Supabase is running and accessible

3. Set environment variables:
```bash
export BASE_URL=http://localhost:3000
```

### Run All Performance Tests

```bash
npm run test:perf
```

This runs:
1. Lighthouse desktop audits
2. Lighthouse mobile audits
3. k6 load test

### Individual Tests

```bash
# Lighthouse desktop
npm run test:lighthouse

# Lighthouse mobile (3G)
npm run test:lighthouse:mobile

# k6 load test
npm run test:load

# k6 spike test
npm run test:spike
```

## Interpreting Results

### Lighthouse Results

Results are saved to `performance/lighthouse-results/`:
- HTML reports for each URL tested
- JSON data for programmatic analysis

**Good scores:**
- Performance: 90-100 (green)
- Accessibility: 90-100 (green)
- Best Practices: 90-100 (green)
- SEO: 90-100 (green)

**Needs improvement:**
- Performance: 50-89 (orange)
- Any category: <50 (red)

### k6 Results

Results are saved to `performance/k6-summary.json`

**Key metrics to watch:**
- `http_req_duration` (p95): Should be <3s
- `http_req_failed`: Should be <1%
- `checks`: Should have high pass rate

**Example output:**
```
✓ homepage status is 200
✓ homepage loads in <3s
✓ donation submission completes in <2s

checks.........................: 95.23% ✓ 12345 ✗ 678
http_req_duration..............: avg=1.2s   p(95)=2.8s
http_req_failed................: 0.45%  ✓ 123   ✗ 27123
http_reqs......................: 27246  90.82/s
```

## Performance Targets

### Requirements 19.1-19.5

1. **Dashboard Load Time**: <3s on 3G (Requirement 19.1)
2. **Navigation Time**: <1s (Requirement 19.2)
3. **Donation Submission**: <2s (Requirement 19.3)
4. **List Rendering**: <1s for 100 records (Requirement 19.4)
5. **Concurrent Users**: Maintain <3s response time with 1000 users (Requirement 19.5)

## Troubleshooting

### High Response Times

- Check database query performance
- Review API route implementations
- Check for N+1 queries
- Verify caching is working
- Check network latency to Supabase

### High Error Rates

- Check application logs
- Verify database connection pool size
- Check rate limiting
- Review RLS policies
- Check for timeout issues

### Memory Issues

- Check for memory leaks
- Review component re-renders
- Verify proper cleanup in useEffect
- Check for large data structures in state

## CI/CD Integration

Add to your CI pipeline:

```yaml
- name: Performance Tests
  run: |
    npm run build
    npm start &
    sleep 10
    npm run test:lighthouse
    npm run test:load
```

## Monitoring in Production

Consider setting up:
- Vercel Analytics for real user monitoring
- Sentry for error tracking and performance monitoring
- Custom metrics dashboard
- Alerting for performance degradation

## Best Practices

1. **Run tests regularly**: Weekly or before major releases
2. **Baseline metrics**: Establish baseline performance metrics
3. **Track trends**: Monitor performance over time
4. **Test realistic scenarios**: Use production-like data volumes
5. **Test different networks**: 3G, 4G, WiFi
6. **Test different devices**: Mobile, tablet, desktop
7. **Load test gradually**: Don't spike to max load immediately
8. **Monitor resources**: CPU, memory, network during tests
