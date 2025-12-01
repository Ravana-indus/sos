import http from 'k6/http'
import { check, sleep } from 'k6'
import { Rate } from 'k6/metrics'

const errorRate = new Rate('errors')

// Spike test: sudden increase to 1000 users
export const options = {
  stages: [
    { duration: '1m', target: 100 }, // Warm up
    { duration: '30s', target: 1000 }, // Spike to 1000 users
    { duration: '3m', target: 1000 }, // Stay at 1000
    { duration: '1m', target: 100 }, // Scale down
    { duration: '1m', target: 0 }, // Recovery
  ],
  thresholds: {
    http_req_duration: ['p(95)<5000'], // Allow higher latency during spike
    http_req_failed: ['rate<0.05'], // Allow 5% error rate during spike
  },
}

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000'

export default function () {
  const res = http.get(`${BASE_URL}/`)
  check(res, {
    'status is 200': (r) => r.status === 200,
  }) || errorRate.add(1)

  sleep(1)
}
