import { useCallback, useEffect, useRef, useState } from 'react'

const GLYPHS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*_+-=<>?/~'

function randomGlyph(): string {
  return GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
}

type Props = {
  text: string
  intervalMs?: number
  className?: string
}

export function DecodeText({ text, intervalMs = 35, className }: Props) {
  const [display, setDisplay] = useState(text)
  const intervalRef = useRef<number | null>(null)

  const clearTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const startDecode = useCallback(() => {
    clearTimer()

    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setDisplay(text)
      return
    }

    let frame = 0
    const framesPerChar = 2

    intervalRef.current = window.setInterval(() => {
      const settledLimit = Math.floor(frame / framesPerChar)
      const next = text
        .split('')
        .map((char, index) => {
          if (char === ' ') return ' '
          if (settledLimit - index > 0) return char
          return randomGlyph()
        })
        .join('')

      setDisplay(next)
      frame += 1

      if (settledLimit > text.length) {
        clearTimer()
        setDisplay(text)
      }
    }, intervalMs)
  }, [clearTimer, intervalMs, text])

  useEffect(() => {
    startDecode()
    return clearTimer
  }, [startDecode, clearTimer])

  return (
    <span
      className={className}
      aria-label={text}
      onMouseEnter={startDecode}
    >
      <span aria-hidden="true">{display}</span>
    </span>
  )
}
