// Every link the platform mails is built here, so the base address is set in one place and a
// deployment changes APP_URL instead of touching code.
export function appUrl(env: NodeJS.ProcessEnv = process.env): string {
  return (env.APP_URL?.trim() || 'http://localhost:3000').replace(/\/+$/, '')
}

export function verifyLink(token: string, env: NodeJS.ProcessEnv = process.env): string {
  return `${appUrl(env)}/verify?token=${encodeURIComponent(token)}`
}

export function resetLink(token: string, env: NodeJS.ProcessEnv = process.env): string {
  return `${appUrl(env)}/reset?token=${encodeURIComponent(token)}`
}
