import { useEffect } from 'react'

/** Spawn a subtle expanding water ripple at the pointer click position. */
export function ClickRipple() {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return

    const handleClick = (event: MouseEvent) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return
      }
      if (event.clientX === 0 && event.clientY === 0) {
        return
      }

      const ripple = document.createElement('div')
      ripple.className = 'click-ripple'
      ripple.setAttribute('aria-hidden', 'true')
      ripple.style.left = `${event.clientX}px`
      ripple.style.top = `${event.clientY}px`

      const cleanup = () => {
        ripple.remove()
      }

      ripple.addEventListener('animationend', cleanup, { once: true })
      document.body.appendChild(ripple)
      window.setTimeout(cleanup, 700)
    }

    document.addEventListener('click', handleClick)
    return () => {
      document.removeEventListener('click', handleClick)
    }
  }, [])

  return null
}
