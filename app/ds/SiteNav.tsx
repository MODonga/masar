'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { logout } from '@/app/actions'
import { Icon, type IconName } from './icons'

// One entry point per destination: the account is the avatar in the header, so it is not repeated
// here. Every item is a real destination; a link that 404s is worse than a shorter menu.
const ITEMS: { href: string; label: string; icon: IconName }[] = [
  { href: '/', label: 'طريقي', icon: 'home' },
  { href: '/tracks', label: 'المجالات', icon: 'map' },
  { href: '/resources', label: 'مصادر', icon: 'book' },
]

function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)
}

export function SiteNav({ signedIn }: { signedIn: boolean }) {
  const pathname = usePathname()
  if (!signedIn) {
    return (
      <nav className="m-nav" aria-label="القائمة الرئيسية">
        <Link href="/login">دخول</Link>
        <Link href="/register">حساب جديد</Link>
      </nav>
    )
  }
  return (
    <nav className="m-nav" aria-label="القائمة الرئيسية">
      {ITEMS.map(it => (
        <Link key={it.href} href={it.href} aria-current={isActive(pathname, it.href) ? 'page' : undefined}>
          <Icon name={it.icon} size={16} />{it.label}
        </Link>
      ))}
      <form action={logout}><button type="submit" className="m-btn m-btn--ghost m-btn--sm">خروج</button></form>
    </nav>
  )
}

/** The phone's destination bar. It lives outside the header on purpose: the header carries a
    backdrop-filter, and a filtered ancestor becomes the containing block for a fixed child. The
    account is not here either: the avatar in the header is the one way to it. */
export function BottomNav() {
  const pathname = usePathname()
  return (
    <nav className="m-bottomnav" aria-label="التنقل السريع">
      {ITEMS.map(it => (
        <Link key={it.href} href={it.href} aria-current={isActive(pathname, it.href) ? 'page' : undefined}>
          <Icon name={it.icon} size={20} /><span>{it.label}</span>
        </Link>
      ))}
    </nav>
  )
}
