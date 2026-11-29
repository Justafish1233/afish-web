import { useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { cn } from '../../lib/utils'

type Props = {
  children: ReactNode
  className?: string
  wrapperClassName?: string
  maxTilt?: number
  as?: 'div' | 'article' | 'li'
}

export function TiltCard({
  children,
  className,
  wrapperClassName,
  maxTilt = 14,
  as = 'div',
}: Props) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)

  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    const card = cardRef.current
    if (!card) return

    const rect = card.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return

    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    const px = x / rect.width
    const py = y / rect.height

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const rotateY = (px - 0.5) * 2 * maxTilt
      const rotateX = (0.5 - py) * 2 * maxTilt
      card.style.setProperty('--rx', `${rotateX.toFixed(2)}deg`)
      card.style.setProperty('--ry', `${rotateY.toFixed(2)}deg`)
    }

    card.style.setProperty('--glow-x', `${x.toFixed(1)}px`)
    card.style.setProperty('--glow-y', `${y.toFixed(1)}px`)
    if (!active) setActive(true)
  }

  function handleMouseLeave() {
    const card = cardRef.current
    if (card) {
      card.style.setProperty('--rx', '0deg')
      card.style.setProperty('--ry', '0deg')
    }
    setActive(false)
  }

  const Wrapper = as

  return (
    <Wrapper className={cn('tilt-wrapper', wrapperClassName)}>
      <div
        ref={cardRef}
        className={cn('tilt-card', className)}
        data-tilting={active ? 'true' : 'false'}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <span className="tilt-glow" aria-hidden="true" />
        {children}
      </div>
    </Wrapper>
  )
}
