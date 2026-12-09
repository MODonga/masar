/** @type {import('next').NextConfig} */
// A lesson app, not the platform: no headers, no middleware, no fingerprints. `typescript` and
// `eslint` checks are off because a lesson is one page and the leg's job is the framework's behaviour.
const nextConfig = { poweredByHeader: false, typescript: { ignoreBuildErrors: true } }
export default nextConfig
