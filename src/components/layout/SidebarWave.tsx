import { useEffect, useRef, type RefObject } from 'react'
import { useReducedMotion } from 'motion/react'

const SVG_WIDTH = 96
const SVG_HEIGHT = 600
const CENTER_X = SVG_WIDTH / 2
const WAVE_OVERHANG = CENTER_X
const MIN_EXCURSION = -24
const MAX_EXCURSION = 42
const STEPS = 72
const DEFAULT_BPM = 132
const STRAIGHT_PATH = `M ${CENTER_X} 0 L ${CENTER_X} ${SVG_HEIGHT}`
const RESTING_CLIP = `inset(0 ${WAVE_OVERHANG}px 0 0)`

function hashTrackSeed(key: string): number {
  let h = 2166136261
  for (let i = 0; i < key.length; i += 1) {
    h ^= key.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) % 1000
}

function bandAverage(
  bins: Uint8Array<ArrayBuffer>,
  start: number,
  end: number,
): number {
  const safeEnd = Math.min(bins.length, end)
  if (safeEnd <= start) return 0
  let sum = 0
  for (let i = start; i < safeEnd; i += 1) {
    sum += bins[i]
  }
  return sum / ((safeEnd - start) * 255)
}

function boostSensitivity(value: number, gain = 1.45): number {
  const clamped = Math.max(0, Math.min(1, value))
  return Math.min(1.5, Math.pow(clamped, 0.58) * gain)
}

function sampleOffsets(getOffset: (u: number) => number): number[] {
  const offsets: number[] = []
  for (let i = 0; i <= STEPS; i += 1) {
    const u = i / STEPS
    // Keep top/bottom corners anchored while letting the middle 90% dance freely
    const edgeFade = Math.pow(Math.sin(u * Math.PI), 0.35)
    offsets.push(
      Math.max(
        MIN_EXCURSION,
        Math.min(MAX_EXCURSION, getOffset(u) * edgeFade),
      ),
    )
  }
  return offsets
}

function buildPathFromOffsets(offsets: number[]): string {
  const points = offsets.map((offset, i) => ({
    x: CENTER_X + offset,
    y: (i / STEPS) * SVG_HEIGHT,
  }))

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

function buildSurfaceClipPolygon(offsets: number[], restingX: number): string {
  const vertices: string[] = ['0px 0%']
  for (let i = 0; i < offsets.length; i += 1) {
    const u = i / STEPS
    vertices.push(
      `${(restingX + offsets[i]).toFixed(1)}px ${(u * 100).toFixed(2)}%`,
    )
  }
  vertices.push('0px 100%')
  return `polygon(${vertices.join(', ')})`
}

export function SidebarWave({
  playing,
  positionSec = 0,
  bpm = DEFAULT_BPM,
  trackKey = '',
  analyserNode = null,
  surfaceRef,
}: {
  playing: boolean
  positionSec?: number
  bpm?: number
  trackKey?: string
  analyserNode?: AnalyserNode | null
  surfaceRef?: RefObject<HTMLDivElement | null>
}) {
  const primaryRef = useRef<SVGPathElement>(null)
  const secondaryRef = useRef<SVGPathElement>(null)
  const ampRef = useRef(0)
  const bandsRef = useRef({ sub: 0, bass: 0, mid: 0, treble: 0 })
  const clockRef = useRef({ basePos: positionSec, syncedAt: 0 })
  const freqBufferRef = useRef<Uint8Array<ArrayBuffer> | null>(null)
  const surfaceWidthRef = useRef(320)
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    const surface = surfaceRef?.current
    if (!surface) return

    const syncWidth = () => {
      if (surface.clientWidth > WAVE_OVERHANG) {
        surfaceWidthRef.current = surface.clientWidth
      }
    }
    syncWidth()

    const observer = new ResizeObserver(syncWidth)
    observer.observe(surface)
    return () => observer.disconnect()
  }, [surfaceRef])

  useEffect(() => {
    clockRef.current = {
      basePos: positionSec,
      syncedAt: performance.now(),
    }
  }, [positionSec, playing, trackKey])

  useEffect(() => {
    const primary = primaryRef.current
    const secondary = secondaryRef.current
    const surface = surfaceRef?.current
    if (!primary || !secondary) return

    const applyRestingState = () => {
      primary.setAttribute('d', STRAIGHT_PATH)
      secondary.setAttribute('d', STRAIGHT_PATH)
      primary.style.strokeWidth = ''
      if (surface) {
        surface.style.clipPath = RESTING_CLIP
      }
    }

    if (shouldReduceMotion) {
      if (playing) {
        const staticOffsets = sampleOffsets(
          (u) => 12 * Math.sin(u * Math.PI * 5),
        )
        primary.setAttribute('d', buildPathFromOffsets(staticOffsets))
        secondary.setAttribute(
          'd',
          buildPathFromOffsets(
            sampleOffsets((u) => 8 * Math.cos(u * Math.PI * 4)),
          ),
        )
        if (surface) {
          const restingX = surfaceWidthRef.current - WAVE_OVERHANG
          surface.style.clipPath = buildSurfaceClipPolygon(
            staticOffsets,
            restingX,
          )
        }
      } else {
        applyRestingState()
      }
      return
    }

    const seed = hashTrackSeed(trackKey)
    let rafId = 0
    let lastTime = performance.now()
    if (clockRef.current.syncedAt === 0) {
      clockRef.current.syncedAt = lastTime
    }

    if (analyserNode) {
      freqBufferRef.current = new Uint8Array(
        new ArrayBuffer(analyserNode.frequencyBinCount),
      )
    } else {
      freqBufferRef.current = null
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now

      const targetAmp = playing ? 1 : 0
      ampRef.current += (targetAmp - ampRef.current) * Math.min(1, dt * 11)
      const amp = ampRef.current

      if (amp < 0.01 && !playing) {
        ampRef.current = 0
        bandsRef.current = { sub: 0, bass: 0, mid: 0, treble: 0 }
        applyRestingState()
        return
      }

      const elapsed = playing ? (now - clockRef.current.syncedAt) / 1000 : 0
      const songTime = clockRef.current.basePos + Math.max(0, elapsed)
      const beats = songTime * (bpm / 60)

      let targetSub = 0
      let targetBass = 0
      let targetMid = 0
      let targetTreble = 0

      if (analyserNode && freqBufferRef.current && playing) {
        analyserNode.getByteFrequencyData(freqBufferRef.current)
        const bins = freqBufferRef.current
        targetSub = boostSensitivity(bandAverage(bins, 0, 4), 1.55)
        targetBass = boostSensitivity(bandAverage(bins, 4, 11), 1.5)
        targetMid = boostSensitivity(bandAverage(bins, 11, 28), 1.45)
        targetTreble = boostSensitivity(bandAverage(bins, 28, 64), 1.4)
      } else {
        const beatFrac = ((beats % 1) + 1) % 1
        const halfBeatFrac = (((beats + 0.5) % 1) + 1) % 1
        const sixteenthFrac = ((beats * 4) % 1 + 1) % 1
        const barIndex = Math.floor(beats / 4)
        const beatInBar = Math.floor(beats) % 4

        const kick = Math.exp(-beatFrac * 5.2)
        const snare =
          beatInBar === 1 || beatInBar === 3
            ? Math.exp(-beatFrac * 6.5)
            : Math.exp(-halfBeatFrac * 7.2) * 0.6
        const hihat = Math.exp(-sixteenthFrac * 9.0)
        const phraseEnergy =
          0.72 +
          0.28 * Math.sin(beats * 0.35 + seed * 0.01) +
          0.14 * Math.cos(barIndex * 0.8 + seed * 0.02)
        const vocalSwell =
          0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(beats * 1.15 + seed), 1.4)

        targetSub = boostSensitivity(0.28 + 0.65 * kick * phraseEnergy, 1.35)
        targetBass = boostSensitivity(
          0.22 + (0.72 * kick + 0.25 * snare) * phraseEnergy,
          1.45,
        )
        targetMid = boostSensitivity(
          0.24 + (0.58 * snare + 0.42 * vocalSwell) * phraseEnergy,
          1.4,
        )
        targetTreble = boostSensitivity(
          0.18 + (0.55 * hihat + 0.35 * snare) * phraseEnergy,
          1.35,
        )
      }

      const b = bandsRef.current
      const follow = (cur: number, tgt: number) => {
        const rate = tgt > cur ? Math.min(1, dt * 28) : Math.min(1, dt * 10)
        return cur + (tgt - cur) * rate
      }
      b.sub = follow(b.sub, targetSub)
      b.bass = follow(b.bass, targetBass)
      b.mid = follow(b.mid, targetMid)
      b.treble = follow(b.treble, targetTreble)

      const transient = Math.min(1.4, b.bass * 0.65 + b.sub * 0.35)
      primary.style.strokeWidth = (1.75 + amp * transient * 1.65).toFixed(2)

      const phase = songTime * (bpm / 60) * Math.PI
      const outwardBias = 9 + 6 * Math.min(1, b.sub)
      const primaryOffsets = sampleOffsets((u) => {
        const subWave =
          (5.0 + 15.5 * b.sub) * Math.sin(u * Math.PI * 2.5 - phase * 0.85)
        const bassWave =
          (3.6 + 13.0 * b.bass) * Math.sin(u * Math.PI * 5.0 + phase * 1.4)
        const midWave =
          (2.2 + 8.8 * b.mid) * Math.cos(u * Math.PI * 9.5 - phase * 2.3)
        const trebleWave =
          (1.1 + 5.4 * b.treble) * Math.sin(u * Math.PI * 17.0 + phase * 4.1)
        return amp * (outwardBias + subWave + bassWave + midWave + trebleWave)
      })

      const secondaryOffsets = sampleOffsets((u) => {
        const echoBass =
          (3.6 + 12.0 * b.bass) *
          Math.sin(u * Math.PI * 4.0 + phase * 1.15 + 1.2)
        const echoMid =
          (2.2 + 8.2 * b.mid) *
          Math.cos(u * Math.PI * 8.0 - phase * 2.0 + 0.6)
        const shimmer =
          (1.2 + 4.8 * b.treble) *
          Math.sin(u * Math.PI * 15.0 + phase * 3.6)
        return amp * (outwardBias * 0.8 + echoBass + echoMid + shimmer)
      })

      primary.setAttribute('d', buildPathFromOffsets(primaryOffsets))
      secondary.setAttribute('d', buildPathFromOffsets(secondaryOffsets))

      if (surface) {
        const restingX = surfaceWidthRef.current - WAVE_OVERHANG
        surface.style.clipPath = buildSurfaceClipPolygon(
          primaryOffsets,
          restingX,
        )
      }

      rafId = window.requestAnimationFrame(tick)
    }

    if (playing || ampRef.current > 0.01) {
      rafId = window.requestAnimationFrame(tick)
    } else {
      applyRestingState()
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [playing, bpm, trackKey, analyserNode, surfaceRef, shouldReduceMotion])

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
