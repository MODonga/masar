// DEP-01 is closed, so the baseline is empty and any advisory fails this job. The file stays because
// it is the mechanism that keeps a new advisory from being added quietly (docs/SECURITY-FINDINGS.md).
import { execFileSync } from 'node:child_process'
import { readFileSync, existsSync } from 'node:fs'

const baselinePath = process.argv.includes('--baseline')
  ? process.argv[process.argv.indexOf('--baseline') + 1]
  : 'docs/audit/dep-baseline.json'

const baseline = existsSync(baselinePath) ? JSON.parse(readFileSync(baselinePath, 'utf8')) : {}
let report
try {
  report = JSON.parse(execFileSync('npm', ['audit', '--omit=dev', '--json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }))
} catch (e) {
  // npm audit exits non-zero when it finds anything; the JSON is still on stdout.
  report = JSON.parse(e.stdout || '{}')
}
const found = Object.entries(report.vulnerabilities ?? {}).map(([pkg, v]) => ({ pkg, severity: v.severity }))
const rank = { info: 0, low: 1, moderate: 2, high: 3, critical: 4 }
const fresh = found.filter(f => {
  const known = baseline[f.pkg]
  return !known || rank[f.severity] > rank[known]
})
console.log(`known advisories in the baseline: ${Object.keys(baseline).length}; found now: ${found.length}`)
for (const f of found) console.log(`  ${f.pkg} ${f.severity}${baseline[f.pkg] ? '' : '  <-- NEW'}`)
if (fresh.length) {
  console.log(`FAIL: ${fresh.length} advisor${fresh.length === 1 ? 'y' : 'ies'} not in ${baselinePath}`)
  process.exit(1)
}
console.log('OK: no advisory outside the documented baseline')
