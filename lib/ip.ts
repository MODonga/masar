// Pure helpers for the sign-in IP bucket. Kept free of next/* imports so they are unit-testable.
//
// `x-forwarded-for` is written by the client unless a proxy in front of us overwrites it, so it is
// only read when TRUSTED_PROXY is set (the deployment sits behind nginx/Cloudflare/etc. that sets
// the header itself). Without that flag every sign-in shares one bucket, which is the safe default:
// the per-account bucket still works, and nobody dodges the IP bucket by inventing a header.
export function pickIp(get: (name: string) => string | null, trustProxy: boolean): string {
  if (trustProxy) {
    const forwarded = get('x-forwarded-for')
    const real = get('x-real-ip')
    const ip = (forwarded ? forwarded.split(',')[0].trim() : real) || ''
    if (ip) return ip
  }
  return 'direct'
}

export const trustProxy = (env: NodeJS.ProcessEnv = process.env) =>
  env.TRUSTED_PROXY === '1' || env.TRUSTED_PROXY === 'true'
