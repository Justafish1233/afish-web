'use client'

import { motion, MotionConfig, type HTMLMotionProps } from 'motion/react'

export interface LoaderMorphingProps
  extends Omit<HTMLMotionProps<'div'>, 'children'> {
  size?: number
  color?: string
  duration?: number
}

export function LoaderMorphing({
  className = '',
  size = 48,
  color = 'currentColor',
  duration = 2,
  style,
  ...props
}: LoaderMorphingProps) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={className}
        style={{
          width: size,
          height: size,
          backgroundColor: color,
          display: 'inline-block',
          flexShrink: 0,
          ...style,
        }}
        animate={{
          borderRadius: ['20%', '50%', '20%', '50%', '20%'],
          rotate: [0, 90, 180, 270, 360],
          scale: [1, 1.2, 1, 1.2, 1],
        }}
        transition={{
          duration,
          ease: 'easeInOut',
          repeat: Infinity,
        }}
        {...props}
      />
    </MotionConfig>
  )
}
