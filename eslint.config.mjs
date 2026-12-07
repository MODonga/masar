import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
// eslint-config-next 16 ships flat configs, so they are spread directly instead of going through
// FlatCompat (which cannot serialise the v16 config object).
const asArray = (c) => (Array.isArray(c) ? c : [c])
export default [
  { ignores: ['node_modules/**', 'lib/generated/**', '.next/**', 'content/**', 'content-src/**', 'handoff/**', 'shots/**', 'design/**', 'design-extract/**', 'test-results/**', 'tools-ref/**', 'tmp_*'] },
  ...asArray(nextVitals),
  ...asArray(nextTs),
  {
    files: ['tests/**/*.ts', 'e2e/**/*.ts', 'scripts/**/*.ts'],
    rules: { '@typescript-eslint/no-explicit-any': 'off' },
  },
]
