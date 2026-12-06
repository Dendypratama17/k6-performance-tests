// QuickPizza is Grafana's public demo built for k6 practice.
// The token is the demo's documented sample token, not a secret.
export const BASE_URL = __ENV.BASE_URL || 'https://quickpizza.grafana.com';
export const TOKEN = __ENV.API_TOKEN || 'abcdef0123456789';

// SLAs shared by every profile. A breached threshold fails the run (non-zero exit code),
// which is what lets CI block a release on performance.
export const thresholds = {
  http_req_failed: ['rate<0.01'],                                // < 1% errors
  http_req_duration: ['p(95)<800', 'p(99)<1500'],                // overall latency
  'http_req_duration{endpoint:recommendation}': ['p(95)<1000'], // heaviest call
  'http_req_duration{endpoint:quotes}': ['p(95)<500'],
  checks: ['rate>0.99'],
  recommendation_calories: ['avg>0'],
};

/**
 * Load profiles. Pick one with  k6 run -e PROFILE=load tests/pizza-recommendation.js
 * Targets are kept deliberately small because the system under test is a shared public demo:
 * the shape of each profile is the point, and VUs scale up on your own environment.
 */
export const profiles = {
  smoke: { executor: 'constant-vus', vus: 1, duration: '30s' },
  load: {
    executor: 'ramping-vus',
    stages: [
      { duration: '1m', target: 10 },
      { duration: '3m', target: 10 },
      { duration: '1m', target: 0 },
    ],
  },
  stress: {
    executor: 'ramping-vus',
    stages: [
      { duration: '1m', target: 10 },
      { duration: '2m', target: 20 },
      { duration: '2m', target: 30 },
      { duration: '1m', target: 0 },
    ],
  },
  spike: {
    executor: 'ramping-vus',
    stages: [
      { duration: '30s', target: 2 },
      { duration: '10s', target: 40 },
      { duration: '1m', target: 40 },
      { duration: '10s', target: 2 },
      { duration: '30s', target: 0 },
    ],
  },
  soak: {
    executor: 'constant-arrival-rate',
    rate: 2,
    timeUnit: '1s',
    duration: '30m',
    preAllocatedVUs: 5,
    maxVUs: 20,
  },
};
