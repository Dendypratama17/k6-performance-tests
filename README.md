# k6 Performance Tests

[![k6](https://github.com/Dendypratama17/k6-performance-tests/actions/workflows/k6.yml/badge.svg)](https://github.com/Dendypratama17/k6-performance-tests/actions/workflows/k6.yml)
![k6](https://img.shields.io/badge/k6-7D64FF?logo=k6&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

Performance testing with **k6**: one realistic user journey, five load profiles (smoke, load, stress, spike, soak) and SLA thresholds that fail the build when they are breached.

The system under test is [QuickPizza](https://quickpizza.grafana.com), Grafana's public demo app for k6 practice.

## The user journey

Each iteration models one customer session:

1. **Browse quotes**: `GET /api/quotes`
2. **Ask for a recommendation**: `POST /api/pizza`, with a weighted mix of real preferences (vegetarian, calorie cap, excluded ingredients and tools)
3. **Think time** of 1 to 3 s between steps
4. Every 10th iteration: **auth negative check**, where a call without a token must get `401`

Functional checks run under load, not just status codes: excluded ingredients never appear, the excluded tool is never used, calories stay within the cap, and vegetarian requests get vegetarian pizzas.

## Load profiles

| Profile | Shape | Purpose |
| --- | --- | --- |
| `smoke` | 1 VU for 30 s | Script sanity and baseline; runs on every push |
| `load` | ramp to 10 VUs, hold 3 min | Expected normal traffic |
| `stress` | 10 → 20 → 30 VUs | Find where latency starts to degrade |
| `spike` | 2 → 40 VUs in 10 s | Sudden burst, then recovery |
| `soak` | 2 req/s for 30 min | Leaks and slow degradation over time |

VU targets are intentionally small because QuickPizza is a shared public demo. The *shape* is the point; scale `target` up on your own environment.

## SLA thresholds

| Metric | Threshold |
| --- | --- |
| Error rate | `http_req_failed` < 1% |
| Overall latency | p95 < 800 ms, p99 < 1500 ms |
| Recommendation endpoint | p95 < 1000 ms |
| Quotes endpoint | p95 < 500 ms |
| Functional checks | > 99% pass |

Requests are tagged per endpoint, so thresholds and results can be read per API rather than as one blended number.

## Reporting

`handleSummary` writes `results/summary.json` and a Markdown table (`results/summary.md`). CI appends it to the GitHub **job summary**, so the result is readable without opening logs.

Latest local smoke run: **19 requests, 0% errors, p95 327 ms, 100% checks, all thresholds passed.**

## Run it

```bash
k6 run tests/pizza-recommendation.js                    # smoke (default)
k6 run -e PROFILE=load tests/pizza-recommendation.js
k6 run -e PROFILE=spike -e BASE_URL=https://staging.example.com tests/pizza-recommendation.js
```

In GitHub Actions, the **Run workflow** button lets you pick any profile.

## Structure

```
├── lib/config.js     BASE_URL, token, thresholds, load profiles
├── lib/pizza.js      Requests, checks and custom metrics per journey step
├── lib/summary.js    JSON + Markdown summary for CI
└── tests/pizza-recommendation.js
```

## Author

**Dendy Pratama**, Senior QA Engineer. [Portfolio](https://dendypratama17.github.io) · [LinkedIn](https://www.linkedin.com/in/dendypratama)
