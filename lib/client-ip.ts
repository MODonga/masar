import { headers } from 'next/headers'

// The address behind a proxy chain, or a fixed label for a direct local connection.
export async function clientIp(): Promise<string> {
  const h = await headers()
  const forwarded = h.get('x-forwarded-for')
  const real = h.get('x-real-ip')
  return (forwarded ? forwarded.split(',')[0].trim() : real) || 'local'
}
