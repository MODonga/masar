/** @type {import('next').NextConfig} */
// Static security headers live here, in one place, for every response including 404s and errors.
// The Content-Security-Policy is not here: it carries a per-request nonce and is set in
// middleware.ts. Keeping one CSP in one place is what stops the two from disagreeing.
const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'no-referrer' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
]
const nextConfig = {
  // No framework fingerprint in every response.
  poweredByHeader: false,
  // A server action body is a form or a JSON payload; nothing this app accepts is bigger than this.
  experimental: { serverActions: { bodySizeLimit: '128kb' } },
  async headers() { return [{ source: '/:path*', headers: securityHeaders }] },
}
export default nextConfig
