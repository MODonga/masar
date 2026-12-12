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
// button itself and covers the screen, and shrinks back into the button on the way home. The form
// still does the work: the transition only decides how the new page is revealed, so the theme is
// still the cookie, still server-rendered, and still right on the first byte.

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

    // The callback resolves once the server action has re-rendered the page with the new theme: the
    // snapshot the browser animates to is the real page, not an empty one.
    const transition = doc.startViewTransition(() => new Promise<void>((resolve) => {
      let settled = false
      const done = () => { if (settled) return; settled = true; observer.disconnect(); resolve() }
      const observer = new MutationObserver(() => { if (root.dataset.theme === next) done() })
      observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
      posting.current = true
      form.requestSubmit()
      // the re-entrant submit fired synchronously inside requestSubmit; the guard has done its job
      posting.current = false
      window.setTimeout(done, 2500)
    }))

    // Which snapshot sits on top decides what the circle reveals. The direction has to live
    // somewhere React does not rewrite: it owns <html>'s attributes on every render after the
    // server action, and the CSP refuses inline styles, so it rides on an element of our own and
    // the stylesheet reads it with :has().
    const carrier = document.createElement('span')
    carrier.className = `vt-dir ${goingDark ? 'vt-dir--dark' : 'vt-dir--light'}`
    carrier.setAttribute('aria-hidden', 'true')

    transition.ready.then(() => {
      document.body.appendChild(carrier)
      const from = `circle(0px at ${x}px ${y}px)`
      const to = `circle(${radius}px at ${x}px ${y}px)`
      root.animate(
        { clipPath: goingDark ? [from, to] : [to, from] },
        {
          duration: 520,
          easing: 'ease-in-out',
          // Light to dark: the new (dark) layer grows out of the button. Dark to light: the old
          // (dark) layer shrinks back into it, so the light page is what stays.
          pseudoElement: goingDark ? '::view-transition-new(root)' : '::view-transition-old(root)',
        },
      )
    }).catch(() => { /* the page already changed; nothing to animate */ })

    transition.finished.finally(() => { carrier.remove() })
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
