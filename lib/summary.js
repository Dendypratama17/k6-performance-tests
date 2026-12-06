// Writes a JSON summary plus a short Markdown report (results/summary.md) that CI
// posts to the GitHub job summary. Built in-house, no remote imports.
function fmt(v) {
  return v === undefined ? '-' : `${v.toFixed(0)} ms`;
}

export function summarize(data, profile) {
  const m = data.metrics;
  const d = m.http_req_duration.values;
  const rows = Object.entries(data.root_group ? m : {})
    .filter(([name, metric]) => metric.thresholds)
    .map(([name, metric]) =>
      Object.entries(metric.thresholds).map(([rule, r]) => `| \`${name}\` | \`${rule}\` | ${r.ok ? '✅ pass' : '❌ fail'} |`),
    )
    .flat();

  const md = [
    `## k6 result: \`${profile}\` profile`,
    '',
    `| Requests | Failed | p50 | p90 | p95 | max | Checks |`,
    `| --- | --- | --- | --- | --- | --- | --- |`,
    `| ${m.http_reqs.values.count} | ${(m.http_req_failed.values.rate * 100).toFixed(2)}% | ${fmt(d.med)} | ${fmt(d['p(90)'])} | ${fmt(d['p(95)'])} | ${fmt(d.max)} | ${(m.checks.values.rate * 100).toFixed(2)}% |`,
    '',
    '| Metric | Threshold | Result |',
    '| --- | --- | --- |',
    ...rows,
    '',
  ].join('\n');

  return {
    stdout: md + '\n',
    'results/summary.md': md,
    'results/summary.json': JSON.stringify(data, null, 2),
  };
}
