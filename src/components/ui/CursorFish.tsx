import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'

const FOLLOW_OFFSET_PX = 32
const IDLE_AFTER_MS = 3500

export function CursorFish() {
  const fishRef = useRef<HTMLDivElement>(null)
  const tailRef = useRef<SVGPathElement>(null)
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    if (shouldReduceMotion || typeof window === 'undefined') return
    if (window.matchMedia('(pointer: coarse)').matches) return

    const el = fishRef.current
    const tail = tailRef.current
    if (!el || !tail) return

    let active = false
    let visible = false
    let targetX = 0
    let targetY = 0
    let fishX = 0
    let fishY = 0
    let facing = 1
    let tilt = 0
    let tailPhase = 0
    let lastMoveAt = 0
    let lastTime = performance.now()
    let rafId = 0

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now

      // Aim slightly behind and below-right/left of pointer so it never obscures clicks
      const desiredX = targetX - facing * FOLLOW_OFFSET_PX
      const desiredY = targetY + 18

      const dx = desiredX - fishX
      const dy = desiredY - fishY
      const dist = Math.hypot(dx, dy)

      const followRate = 1 - Math.exp(-8.5 * dt)
      fishX += dx * followRate
      fishY += dy * followRate

      if (Math.abs(targetX - fishX) > 6) {
        facing = targetX >= fishX ? 1 : -1
      }

      const rawTilt =
        dist > 2
          ? Math.atan2(dy, Math.max(18, Math.abs(dx))) * (180 / Math.PI)
          : 0
      const clampedTilt = Math.max(-24, Math.min(24, rawTilt))
      tilt += (clampedTilt - tilt) * (1 - Math.exp(-10 * dt))

      const speedFactor = Math.min(1, dist / 90)
      tailPhase += dt * (5.5 + speedFactor * 14)
      const tailAngle = Math.sin(tailPhase) * (8 + speedFactor * 14)
      const bobY = Math.sin(now * 0.004) * 2

      const idle = now - lastMoveAt > IDLE_AFTER_MS
      const targetOpacity = !visible ? 0 : idle ? 0.45 : 0.94

      el.style.opacity = String(targetOpacity)
      el.style.transform = `translate3d(${fishX.toFixed(1)}px, ${(fishY + bobY).toFixed(1)}px, 0) translate(-50%, -50%) scaleX(${facing}) rotate(${tilt.toFixed(1)}deg)`
      tail.style.transform = `rotate(${tailAngle.toFixed(1)}deg)`

      if (visible || targetOpacity > 0.01) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        rafId = 0
      }
    }

    const startLoop = () => {
      if (!rafId) {
        lastTime = performance.now()
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== 'mouse') return
      targetX = event.clientX
      targetY = event.clientY
      lastMoveAt = performance.now()

      if (!active) {
        active = true
        fishX = targetX - FOLLOW_OFFSET_PX
        fishY = targetY + 18
      }
      visible = true
      startLoop()
    }

    const handleMouseLeave = () => {
      visible = false
      el.style.opacity = '0'
      stopLoop()
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      stopLoop()
      window.removeEventListener('pointermove', handlePointerMove)
      document.documentElement.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [shouldReduceMotion])

  if (shouldReduceMotion) return null

  return (
    <div ref={fishRef} className="cursor-fish" aria-hidden="true">
      <svg
        viewBox="0 0 36 24"
        width="40"
        height="27"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          ref={tailRef}
          d="M 11 12 L 3 6.5 Q 1.5 12 3 17.5 Z"
          fill="#5fa8ff"
          style={{ transformOrigin: '11px 12px' }}
        />
        <path d="M 16 5.5 Q 20 2 23 5.8 Z" fill="#bce2ff" />
        <path
          d="M 10 12 C 12 5.2 26 4.2 33 12 C 26 19.8 12 18.8 10 12 Z"
          fill="#95d1ff"
        />
        <path d="M 17 16.5 L 14.5 20.5 L 20.5 17.6 Z" fill="#5fa8ff" />
        <circle cx="27.2" cy="10.8" r="1.45" fill="#0b1220" />
        <circle cx="27.7" cy="10.3" r="0.45" fill="#ffffff" />
      </svg>
    </div>
  )
}
