import { NextResponse, type NextRequest } from 'next/server'
import manifest from './app/route-manifest.json'

// A track or phase that is not in the build-time snapshot answers with a real 404 status. The
// rendered page is the same handled not-found page; only the status differs.
function missingPath(pathname: string): boolean {
  const m = pathname.match(/^\/tracks\/([^/]+)(?:\/([^/]+))?/)
  if (!m) return false
  const tracks = (manifest as { tracks?: Record<string, number[]> }).tracks || {}
  const slugs = Object.keys(tracks)
  if (!slugs.length) return false
  let slug = m[1]
  try { slug = decodeURIComponent(slug) } catch { /* keep raw */ }
  if (!(slug in tracks)) return true
  if (m[2] === undefined) return false
  const order = Number(m[2])
  return !tracks[slug].includes(order)
}

// One CSP for the whole app, built per request so it can carry a nonce. Next reads the policy
// from the request headers and stamps its own inline bootstrap scripts with the same nonce,
// which is why script-src needs no 'unsafe-inline'.
export function middleware(req: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    `style-src 'self' 'nonce-${nonce}'`,
    "img-src 'self' data:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    'upgrade-insecure-requests',
  ].join('; ')
  // Only a document response carries inline scripts, so only those requests get the nonce
  // forwarded to the renderer. Server-action POSTs pass through untouched: rewriting their
  // request headers makes Next treat the action response as a document, and the client then
  // never applies the redirect the action returned.
  if (req.method === 'GET' && missingPath(req.nextUrl.pathname)) {
    const res = NextResponse.rewrite(new URL('/missing', req.url), { status: 404 })
    res.headers.set('content-security-policy', csp)
    return res
  }
  if (req.method !== 'GET') {
    const res = NextResponse.next()
    res.headers.set('content-security-policy', csp)
    return res
  }
  const headers = new Headers(req.headers)
  headers.set('x-nonce', nonce)
  headers.set('content-security-policy', csp)
  const res = NextResponse.next({ request: { headers } })
  res.headers.set('content-security-policy', csp)
  return res
}

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] }
