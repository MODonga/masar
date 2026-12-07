import { headers } from 'next/headers'
import { pickIp, trustProxy } from './ip'

export async function clientIp(): Promise<string> {
  const h = await headers()
  return pickIp(name => h.get(name), trustProxy())
}
