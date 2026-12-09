// Builds the standalone verifier archive from the committed tree, so the archive can never drift from
// what is in git: the runner, the Next fixture, the README and a package.json with the platform's own
// pinned versions. Writes masar-verify.tar.gz to the path given as the first argument.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const out = process.argv[2] || 'masar-verify.tar.gz'
const stage = fs.mkdtempSync(path.join(fs.realpathSync('/tmp'), 'masar-verify-build-'))
const root = path.join(stage, 'masar-verify')
fs.mkdirSync(path.join(root, 'handoff'), { recursive: true })

// Only files tracked at HEAD: a dirty working tree cannot leak into an archive handed to someone else.
const tracked = execFileSync('git', ['ls-tree', '-r', '--name-only', 'HEAD'], { encoding: 'utf8' }).split('\n')
for (const rel of tracked) {
  const wanted = ['handoff/verify_part.mjs', 'handoff/next-fixture/', 'handoff/verify-README.md', 'docs/reading-lessons.md']
  if (!wanted.some(w => rel.startsWith(w))) continue
  const dest = path.join(root, rel === 'handoff/verify-README.md' ? 'README.md' : rel)
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  fs.writeFileSync(dest, execFileSync('git', ['show', 'HEAD:' + rel], { maxBuffer: 1 << 26 }))
}

const pkg = {
  name: 'masar-verify',
  private: true,
  type: 'module',
  description: 'Standalone runner for Masar content part files: php, sql, js, ts, react, browser and next lesson legs.',
  scripts: { setup: 'npm install && npx playwright install chromium' },
  dependencies: {
    next: '16.5.1',
    react: '19.3.1',
    'react-dom': '19.3.1',
    // The js leg mounts components with jsdom. Masar's own package.json carries it as a
    // devDependency, so CI has it and a runner without it fails 40 js lessons that pass there.
    jsdom: '^31.0.1',
    playwright: '^1.56.0',
    tsx: '^4.20.0',
    typescript: '^5.9.0',
    '@types/node': '^22.0.0',
    '@types/react': '^19.0.0',
    '@types/react-dom': '^19.0.0',
  },
}
fs.writeFileSync(path.join(root, 'package.json'), JSON.stringify(pkg, null, 2) + '\n')

// Refuse to build a broken archive: every file must exist and be non-empty.
const required = ['package.json', 'README.md', 'handoff/verify_part.mjs', 'handoff/next-fixture/package.json', 'handoff/next-fixture/next.config.mjs', 'handoff/next-fixture/tsconfig.json', 'handoff/next-fixture/app/layout.tsx', 'docs/reading-lessons.md']
for (const rel of required) {
  const f = path.join(root, rel)
  if (!fs.existsSync(f) || fs.statSync(f).size === 0) throw new Error('archive is missing or has an empty ' + rel)
}
execFileSync('tar', ['-czf', out, '-C', stage, 'masar-verify'])
const size = fs.statSync(out).size
console.log(`archive ${out}: ${size} bytes, ${required.length} required files verified non-empty`)
fs.rmSync(stage, { recursive: true, force: true })
