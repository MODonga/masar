'use client'
import { usePathname } from 'next/navigation'
import { useRef } from 'react'
import { setTheme } from '@/app/actions'
import { Icon } from './icons'
import type { Theme } from '@/lib/theme'

// The toggle posts the other theme to a server action, which sets the cookie and sends the reader
// back to the page they were on. No client state, so the icon always matches the HTML that was
// actually rendered.
//
// On a browser with the View Transitions API the switch is drawn as a circle that starts at the
// button itself and grows until it covers the screen, and shrinks back into the button on the way
// home. The form still does the work: the transition only decides how the new page is revealed, so
// the theme is still the cookie, still server-rendered, and still there on the first byte.

type ViewTransitionDocument = Document & {
  startViewTransition?: (cb: () => Promise<void> | void) => { ready: Promise<void>; finished: Promise<void> }
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function ThemeToggle({ theme }: { theme: Theme }) {
  const path = usePathname()
  const next: Theme = theme === 'dark' ? 'light' : 'dark'
  const formRef = useRef<HTMLFormElement>(null)
  // requestSubmit re-fires this handler; the second pass must let the form post for real.
  const posting = useRef(false)

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    const form = formRef.current
    const doc = document as ViewTransitionDocument
    // No support, or the reader asked for less motion: the form posts exactly as it always did.
    if (!form || posting.current || !doc.startViewTransition || prefersReducedMotion()) return
    const button = form.querySelector('button')
    if (!button) return
    e.preventDefault()

    const box = button.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    // The farthest corner, so 100% of the circle always covers the viewport.
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
    const root = document.documentElement
    const goingDark = next === 'dark'

    // Which snapshot sits on top for this direction. Two custom properties, not a class: React owns
    // <html>'s class attribute and rewrites it when the server action re-renders the layout.
    root.style.setProperty('--vt-old-z', goingDark ? '0' : '1')
    root.style.setProperty('--vt-new-z', goingDark ? '1' : '0')

    // The callback resolves once the server action has re-rendered the page with the new theme:
    // the snapshot the browser animates to is the real page, not an empty one.
    const transition = doc.startViewTransition(() => new Promise<void>((resolve) => {
      let settled = false
      const done = () => { if (settled) return; settled = true; observer.disconnect(); resolve() }
      const observer = new MutationObserver(() => { if (root.dataset.theme === next) done() })
      observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
      posting.current = true
      form.requestSubmit()
      window.setTimeout(done, 2500)
    }))

    transition.ready.then(() => {
      const from = `circle(0px at ${x}px ${y}px)`
      const to = `circle(${radius}px at ${x}px ${y}px)`
      root.animate(
        { clipPath: goingDark ? [from, to] : [to, from] },
        {
          duration: 520,
          easing: 'ease-in-out',
          // Light to dark: the new (dark) layer grows. Dark to light: the old (dark) layer shrinks
          // back into the button and the light page is what stays.
          pseudoElement: goingDark ? '::view-transition-new(root)' : '::view-transition-old(root)',
        },
      )
    }).catch(() => { /* the page already changed; nothing to animate */ })
    transition.finished.finally(() => {
      root.style.removeProperty('--vt-old-z')
      root.style.removeProperty('--vt-new-z')
      // the next toggle is a fresh switch, not the pass that requestSubmit made
      posting.current = false
    })
  }

  return (
    <form action={setTheme} onSubmit={onSubmit} ref={formRef}>
      <input type="hidden" name="theme" value={next} />
      <input type="hidden" name="next" value={path} />
      <button className="m-icon-btn" type="submit"
        aria-label={next === 'dark' ? 'الوضع الليلي' : 'الوضع النهاري'} title={next === 'dark' ? 'الوضع الليلي' : 'الوضع النهاري'}>
        <Icon name={next === 'dark' ? 'moon' : 'sun'} size={18} />
      </button>
    </form>
  )
}
