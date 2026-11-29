import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'

const SVG_WIDTH = 36
const SVG_HEIGHT = 600
const CENTER_X = SVG_WIDTH / 2
const STEPS = 56
const DEFAULT_BPM = 128
const STRAIGHT_PATH = `M ${CENTER_X} 0 L ${CENTER_X} ${SVG_HEIGHT}`

function buildSmoothWavePath(getOffset: (u: number) => number): string {
  const points: Array<{ x: number; y: number }> = []
  for (let i = 0; i <= STEPS; i += 1) {
    const u = i / STEPS
    const edgeFade = Math.sin(u * Math.PI)
    const clampedOffset = Math.max(
      -(CENTER_X - 2),
      Math.min(CENTER_X - 2, getOffset(u) * edgeFade),
    )
    points.push({
      x: CENTER_X + clampedOffset,
      y: u * SVG_HEIGHT,
    })
  }

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`
  for (let i = 1; i < points.length - 1; i += 1) {
    const midX = (points[i].x + points[i + 1].x) / 2
    const midY = (points[i].y + points[i + 1].y) / 2
    d += ` Q ${points[i].x.toFixed(2)} ${points[i].y.toFixed(2)} ${midX.toFixed(2)} ${midY.toFixed(2)}`
  }
  const last = points[points.length - 1]
  d += ` L ${last.x.toFixed(2)} ${last.y.toFixed(2)}`
  return d
}

export function SidebarWave({
  playing,
  positionSec = 0,
  bpm = DEFAULT_BPM,
}: {
  playing: boolean
  positionSec?: number
  bpm?: number
}) {
  const primaryRef = useRef<SVGPathElement>(null)
  const secondaryRef = useRef<SVGPathElement>(null)
  const ampRef = useRef(0)
  const clockRef = useRef({ basePos: positionSec, syncedAt: 0 })
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    clockRef.current = {
      basePos: positionSec,
      syncedAt: performance.now(),
    }
  }, [positionSec, playing])

  useEffect(() => {
    const primary = primaryRef.current
    const secondary = secondaryRef.current
    if (!primary || !secondary) return

    if (shouldReduceMotion) {
      if (playing) {
        primary.setAttribute(
          'd',
          buildSmoothWavePath((u) => 7 * Math.sin(u * Math.PI * 5)),
        )
        secondary.setAttribute(
          'd',
          buildSmoothWavePath((u) => 4.5 * Math.cos(u * Math.PI * 4)),
        )
      } else {
        primary.setAttribute('d', STRAIGHT_PATH)
        secondary.setAttribute('d', STRAIGHT_PATH)
      }
      return
    }

    let rafId = 0
    let lastTime = performance.now()
    if (clockRef.current.syncedAt === 0) {
      clockRef.current.syncedAt = lastTime
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now

      const target = playing ? 1 : 0
      ampRef.current += (target - ampRef.current) * Math.min(1, dt * 9)

      const amp = ampRef.current
      if (amp < 0.01 && !playing) {
        ampRef.current = 0
        primary.setAttribute('d', STRAIGHT_PATH)
        secondary.setAttribute('d', STRAIGHT_PATH)
        primary.style.strokeWidth = '1.65'
        return
      }

      const elapsed = playing ? (now - clockRef.current.syncedAt) / 1000 : 0
      const songTime = clockRef.current.basePos + Math.max(0, elapsed)
      const beats = songTime * (bpm / 60)

      const beatFrac = ((beats % 1) + 1) % 1
      const halfBeatFrac = (((beats + 0.5) % 1) + 1) % 1
      const kick = Math.pow(Math.max(0, 1 - beatFrac * 2.1), 2.2)
      const offbeat = Math.pow(Math.max(0, 1 - halfBeatFrac * 2.5), 2.4)
      const beatInBar = Math.floor(beats) % 4
      const barAccent = beatInBar === 0 ? 1.15 : beatInBar === 2 ? 0.95 : 0.78

      primary.style.strokeWidth = (1.55 + amp * kick * 0.9).toFixed(2)

      primary.setAttribute(
        'd',
        buildSmoothWavePath((u) => {
          const bass =
            (3.2 + 8.6 * kick * barAccent) *
            Math.sin(u * Math.PI * 4 - beats * Math.PI)
          const mid =
            (1.6 + 4.4 * offbeat) *
            Math.sin(u * Math.PI * 8 + beats * Math.PI * 2)
          const treble =
            (0.9 + 2.4 * kick) *
            Math.cos(u * Math.PI * 14 - beats * Math.PI * 4)
          return amp * (bass + mid + treble)
        }),
      )

      secondary.setAttribute(
        'd',
        buildSmoothWavePath((u) => {
          const echo =
            (2.2 + 5.8 * offbeat + 2.4 * kick) *
            Math.sin(u * Math.PI * 6 + beats * Math.PI * 1.5 + 1.1)
          const shimmer =
            (1.0 + 2.2 * kick) *
            Math.cos(u * Math.PI * 12 - beats * Math.PI * 3)
          return amp * (echo + shimmer)
        }),
      )

      rafId = window.requestAnimationFrame(tick)
    }

    if (playing || ampRef.current > 0.01) {
      rafId = window.requestAnimationFrame(tick)
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [playing, bpm, shouldReduceMotion])

  return (
    <svg
      className="sidebar-wave"
      viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        ref={secondaryRef}
        className="sidebar-wave-echo"
        d={STRAIGHT_PATH}
        fill="none"
        vectorEffect="non-scaling-stroke"
      />
      <path
        ref={primaryRef}
        className="sidebar-wave-line"
        d={STRAIGHT_PATH}
        fill="none"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
