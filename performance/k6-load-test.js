import http from 'k6/http'
import { check, sleep } from 'k6'
import { Rate } from 'k6/metrics'

// Custom metrics
const errorRate = new Rate('errors')

// Test configuration
export const options = {
  stages: [
    { duration: '2m', target: 100 }, // Ramp up to 100 users
    { duration: '5m', target: 100 }, // Stay at 100 users
    { duration: '2m', target: 500 }, // Ramp up to 500 users
    { duration: '5m', target: 500 }, // Stay at 500 users
    { duration: '2m', target: 1000 }, // Ramp up to 1000 users
    { duration: '5m', target: 1000 }, // Stay at 1000 users
    { duration: '2m', target: 0 }, // Ramp down to 0 users
  ],
  thresholds: {
    http_req_duration: ['p(95)<3000'], // 95% of requests should be below 3s
    http_req_failed: ['rate<0.01'], // Error rate should be less than 1%
    errors: ['rate<0.1'], // Custom error rate should be less than 10%
  },
}

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000'

export default function () {
  // Test 1: Load homepage
  let res = http.get(`${BASE_URL}/`)
  check(res, {
    'homepage status is 200': (r) => r.status === 200,
    'homepage loads in <3s': (r) => r.timings.duration < 3000,
  }) || errorRate.add(1)

  sleep(1)

  // Test 2: Load dashboard
  res = http.get(`${BASE_URL}/dashboard`)
  check(res, {
    'dashboard status is 200': (r) => r.status === 200,
    'dashboard loads in <3s': (r) => r.timings.duration < 3000,
  }) || errorRate.add(1)

  sleep(1)

  // Test 3: Load GS division data
  res = http.get(`${BASE_URL}/api/geographic/gs-divisions`)
  check(res, {
    'GS divisions API status is 200': (r) => r.status === 200,
    'GS divisions API responds in <2s': (r) => r.timings.duration < 2000,
  }) || errorRate.add(1)

  sleep(1)

  // Test 4: Submit donation (POST request)
  const donationPayload = JSON.stringify({
    gs_division_id: 1,
    donor_name: `Load Test User ${__VU}`,
    donor_contact: '+94771234567',
    item_type: 'Food',
    quantity: 100,
  })

  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
  }

  res = http.post(`${BASE_URL}/api/donations`, donationPayload, params)
  check(res, {
    'donation submission status is 200 or 201': (r) => r.status === 200 || r.status === 201,
    'donation submission completes in <2s': (r) => r.timings.duration < 2000,
  }) || errorRate.add(1)

  sleep(2)

  // Test 5: Submit request (POST request)
  const requestPayload = JSON.stringify({
    gs_division_id: 1,
    display_name: `Load Test Requester ${__VU}`,
    phone: '+94771234567',
    address: 'Load Test Address',
    situation_description: 'Load testing the platform',
    items_needed: {
      food: 50,
      water: 100,
    },
  })

  res = http.post(`${BASE_URL}/api/requests`, requestPayload, params)
  check(res, {
    'request submission status is 200 or 201': (r) => r.status === 200 || r.status === 201,
    'request submission completes in <2s': (r) => r.timings.duration < 2000,
  }) || errorRate.add(1)

  sleep(2)

  // Test 6: Export data
  res = http.get(`${BASE_URL}/api/export?format=json`)
  check(res, {
    'export API status is 200': (r) => r.status === 200,
    'export completes in <5s': (r) => r.timings.duration < 5000,
  }) || errorRate.add(1)

  sleep(3)
}

export function handleSummary(data) {
  return {
    'performance/k6-summary.json': JSON.stringify(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  }
}

function textSummary(data, options) {
  const indent = options.indent || ''
  const enableColors = options.enableColors || false

  let summary = '\n'
  summary += `${indent}Test Summary:\n`
  summary += `${indent}  Scenarios: ${data.metrics.scenarios ? Object.keys(data.metrics.scenarios).length : 0}\n`
  summary += `${indent}  Checks: ${data.metrics.checks ? data.metrics.checks.values.passes : 0} passed, ${data.metrics.checks ? data.metrics.checks.values.fails : 0} failed\n`
  summary += `${indent}  HTTP Requests: ${data.metrics.http_reqs ? data.metrics.http_reqs.values.count : 0}\n`
  summary += `${indent}  HTTP Request Duration (avg): ${data.metrics.http_req_duration ? data.metrics.http_req_duration.values.avg.toFixed(2) : 0}ms\n`
  summary += `${indent}  HTTP Request Duration (p95): ${data.metrics.http_req_duration ? data.metrics.http_req_duration.values['p(95)'].toFixed(2) : 0}ms\n`
  summary += `${indent}  HTTP Request Failed: ${data.metrics.http_req_failed ? (data.metrics.http_req_failed.values.rate * 100).toFixed(2) : 0}%\n`

  return summary
}
