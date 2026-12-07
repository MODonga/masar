import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { FlatCompat } from '@eslint/eslintrc'
const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) })
export default [
  { ignores: ['node_modules/**', '.next/**', 'content/**', 'content-src/**', 'handoff/**', 'shots/**', 'design/**', 'design-extract/**', 'test-results/**', 'tools-ref/**', 'tmp_*'] },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    files: ['tests/**/*.ts', 'e2e/**/*.ts', 'scripts/**/*.ts'],
    rules: { '@typescript-eslint/no-explicit-any': 'off' },
  },
]
