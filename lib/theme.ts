import { cookies } from 'next/headers'

// One cookie carries the reader's theme. It is read on the server so the first byte of HTML
// already carries the right palette; nothing on the client has to patch the page afterwards.
export const THEME_COOKIE = 'masar_theme'
export type Theme = 'light' | 'dark'

export async function currentTheme(): Promise<Theme> {
  const value = (await cookies()).get(THEME_COOKIE)?.value
  return value === 'dark' ? 'dark' : 'light'
}
