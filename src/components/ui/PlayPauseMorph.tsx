'use client'

import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { cn } from '../../lib/utils'

export interface PlayPauseMorphProps {
  isPlaying?: boolean
  onPlayingChange?: (isPlaying: boolean) => void
  className?: string
  ariaLabel?: string
}

export function PlayPauseMorph({
  isPlaying: controlledIsPlaying,
  onPlayingChange,
  className = '',
  ariaLabel,
}: PlayPauseMorphProps) {
  const [uncontrolledIsPlaying, setUncontrolledIsPlaying] = useState(false)
  const shouldReduceMotion = useReducedMotion()

  const isPlaying =
    controlledIsPlaying !== undefined
      ? controlledIsPlaying
      : uncontrolledIsPlaying

  const toggle = () => {
    const next = !isPlaying
    if (controlledIsPlaying === undefined) setUncontrolledIsPlaying(next)
    onPlayingChange?.(next)
  }

  const spring = shouldReduceMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 380, damping: 32, mass: 0.7 }

  const leftBarPath = isPlaying
    ? 'M 14 5 L 18 5 L 18 19 L 14 19 Z'
    : 'M 13 8.5 L 19 12 L 19 12 L 13 15.5 Z'

  const rightBarPath = isPlaying
    ? 'M 6 5 L 10 5 L 10 19 L 6 19 Z'
    : 'M 7 5 L 13 8.5 L 13 15.5 L 7 19 Z'

  return (
    <motion.button
      type="button"
      onClick={toggle}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.97 }}
      aria-pressed={isPlaying}
      aria-label={ariaLabel ?? (isPlaying ? '暫停' : '播放')}
      className={cn('sidebar-mini-btn', className)}
    >
      <svg
        viewBox="0 0 24 24"
        width="16"
        height="16"
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
      >
        <motion.path
          initial={false}
          animate={{ d: rightBarPath }}
          transition={spring}
          fill="currentColor"
        />
        <motion.path
          initial={false}
          animate={{ d: leftBarPath }}
          transition={spring}
          fill="currentColor"
        />
      </svg>
    </motion.button>
  )
}
