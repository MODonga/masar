'use client'
import { usePathname } from 'next/navigation'
import { setTheme } from '@/app/actions'
import { Icon } from './icons'
import type { Theme } from '@/lib/theme'

// The toggle posts the other theme to a server action, which sets the cookie and sends the
// reader back to the page they were on. No client state, so the icon always matches the HTML
// that was actually rendered.
export function ThemeToggle({ theme }: { theme: Theme }) {
  const path = usePathname()
  const next: Theme = theme === 'dark' ? 'light' : 'dark'
  return (
    <form action={setTheme}>
      <input type="hidden" name="theme" value={next} />
      <input type="hidden" name="next" value={path} />
      <button className="m-icon-btn" type="submit"
        aria-label={next === 'dark' ? 'الوضع الليلي' : 'الوضع النهاري'} title={next === 'dark' ? 'الوضع الليلي' : 'الوضع النهاري'}>
        <Icon name={next === 'dark' ? 'moon' : 'sun'} size={18} />
      </button>
    </form>
  )
}
