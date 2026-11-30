'use client'

import { motion, MotionConfig, useReducedMotion } from 'motion/react'

export interface BusyFishProps {
  facing?: 'left' | 'right'
  size?: number
  className?: string
}

export function BusyFish({
  facing = 'right',
  size = 32,
  className = '',
}: BusyFishProps) {
  const shouldReduceMotion = useReducedMotion()
  const height = Math.round((size * 24) / 36)

  return (
    <MotionConfig reducedMotion="user">
      <motion.span
        className={className}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: size,
          height,
          flexShrink: 0,
        }}
        animate={
          shouldReduceMotion
            ? { scaleX: facing === 'left' ? -1 : 1 }
            : {
                scaleX: facing === 'left' ? -1 : 1,
                y: [0, -2, 0, 1.5, 0],
                rotate: [0, -3, 0, 2.5, 0],
              }
        }
        transition={{
          scaleX: { type: 'spring', stiffness: 320, damping: 24 },
          y: { duration: 2.2, ease: 'easeInOut', repeat: Infinity },
          rotate: { duration: 2.2, ease: 'easeInOut', repeat: Infinity },
        }}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 36 24"
          width={size}
          height={height}
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* 尾鰭色塊 */}
          <motion.path
            d="M 11 12 L 3 6.5 Q 1.5 12 3 17.5 Z"
            fill="#5fa8ff"
            style={{ transformOrigin: '11px 12px' }}
            animate={
              shouldReduceMotion ? undefined : { rotate: [-14, 14, -14] }
            }
            transition={{
              duration: 0.75,
              ease: 'easeInOut',
              repeat: Infinity,
            }}
          />
          {/* 背鰭小色塊 */}
          <path d="M 16 5.5 Q 20 2 23 5.8 Z" fill="#bce2ff" />
          {/* 魚身簡筆色塊 */}
          <path
            d="M 10 12 C 12 5.2 26 4.2 33 12 C 26 19.8 12 18.8 10 12 Z"
            fill="#95d1ff"
          />
          {/* 腹部小鰭色塊 */}
          <path d="M 17 16.5 L 14.5 20.5 L 20.5 17.6 Z" fill="#5fa8ff" />
          {/* 眼睛 */}
          <circle cx="27.2" cy="10.8" r="1.45" fill="#0b1220" />
          <circle cx="27.7" cy="10.3" r="0.45" fill="#ffffff" />
        </svg>
      </motion.span>
    </MotionConfig>
  )
}
