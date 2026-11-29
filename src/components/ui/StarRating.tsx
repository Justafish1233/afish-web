'use client'

import { useState } from 'react'
import { Star } from 'lucide-react'
import { motion, MotionConfig } from 'motion/react'

type Props = {
  label?: string
}

const STARS = [1, 2, 3, 4, 5] as const

const CONFETTI_PIECES = [
  { id: 1, x: 26, y: -26, rotate: 145, color: '#ffd166', w: 8, h: 3 },
  { id: 2, x: 40, y: -18, rotate: 210, color: '#8fcbff', w: 7, h: 3 },
  { id: 3, x: 46, y: -2, rotate: 290, color: '#ff7eb6', w: 9, h: 3 },
  { id: 4, x: 38, y: 16, rotate: 165, color: '#82ec83', w: 7, h: 3 },
  { id: 5, x: 24, y: 24, rotate: 240, color: '#ffd166', w: 8, h: 3 },
  { id: 6, x: 14, y: -30, rotate: 110, color: '#ffffff', w: 6, h: 3 },
  { id: 7, x: 32, y: -32, rotate: 320, color: '#ff7eb6', w: 7, h: 3 },
  { id: 8, x: 52, y: -10, rotate: 195, color: '#ffd166', w: 8, h: 3 },
  { id: 9, x: 48, y: 12, rotate: 270, color: '#8fcbff', w: 7, h: 3 },
  { id: 10, x: 30, y: 28, rotate: 340, color: '#82ec83', w: 6, h: 3 },
  { id: 11, x: 18, y: -16, rotate: 180, color: '#8fcbff', w: 6, h: 3 },
  { id: 12, x: 20, y: 12, rotate: 225, color: '#ffffff', w: 6, h: 3 },
] as const

export function StarRating({ label = '專案評分' }: Props) {
  const [rating, setRating] = useState(0)
  const [hovered, setHovered] = useState<number | null>(null)
  const [popped, setPopped] = useState<{ star: number; count: number } | null>(
    null,
  )
  const [burstCount, setBurstCount] = useState(0)

  const displayValue = hovered ?? rating

  function triggerConfetti() {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }
    setBurstCount((count) => count + 1)
  }

  function handleHover(value: number) {
    if (value === 5 && hovered !== 5) {
      triggerConfetti()
    }
    setHovered(value)
  }

  function handleSelect(value: number) {
    setRating(value)
    setPopped((prev) => ({
      star: value,
      count: (prev?.count ?? 0) + 1,
    }))
    if (value === 5) {
      triggerConfetti()
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="star-rating"
        role="radiogroup"
        aria-label={label}
        onMouseLeave={() => setHovered(null)}
      >
        {STARS.map((starValue) => {
          const lit = starValue <= displayValue
          const isPopping = popped?.star === starValue

          return (
            <button
              key={starValue}
              type="button"
              role="radio"
              aria-checked={rating === starValue}
              aria-label={`給予 ${starValue} 顆星`}
              className={lit ? 'star-button is-lit' : 'star-button'}
              onMouseEnter={() => handleHover(starValue)}
              onFocus={() => handleHover(starValue)}
              onBlur={() => setHovered(null)}
              onClick={() => handleSelect(starValue)}
            >
              <motion.span
                key={
                  isPopping ? `${starValue}-${popped.count}` : String(starValue)
                }
                className="star-icon-wrap"
                initial={isPopping ? { scale: 1.45 } : false}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 440, damping: 14 }}
              >
                <Star
                  size={19}
                  fill={lit ? 'currentColor' : 'none'}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </motion.span>
            </button>
          )
        })}

        {burstCount > 0 && (
          <span key={burstCount} className="confetti-anchor" aria-hidden="true">
            {CONFETTI_PIECES.map((piece) => (
              <motion.span
                key={piece.id}
                className="confetti-ribbon"
                style={{
                  width: piece.w,
                  height: piece.h,
                  backgroundColor: piece.color,
                }}
                initial={{ x: -4, y: 0, scale: 0, rotate: 0, opacity: 1 }}
                animate={{
                  x: piece.x,
                  y: piece.y,
                  scale: [0, 1.15, 0.85],
                  rotate: piece.rotate,
                  opacity: [1, 1, 0],
                }}
                transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
              />
            ))}
          </span>
        )}
      </div>
    </MotionConfig>
  )
}
