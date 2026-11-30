'use client'

import { useState } from 'react'
import { LayoutGroup, motion, MotionConfig } from 'motion/react'
import { cn } from '../../lib/utils'
import { Button } from './button'

export interface SegmentedFilterItem {
  value: string | null
  label: string
  count?: number
  ariaLabel?: string
}

const SLIDE_SPRING = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 22,
  mass: 0.75,
}

export function SegmentedFilter({
  items,
  value,
  onChange,
  layoutId,
  ariaLabel,
  className,
}: {
  items: SegmentedFilterItem[]
  value: string | null
  onChange: (next: string | null) => void
  layoutId: string
  ariaLabel: string
  className?: string
}) {
  const [hoveredValue, setHoveredValue] = useState<string | null | undefined>(
    undefined,
  )

  if (items.length === 0) return null

  const visualValue = hoveredValue !== undefined ? hoveredValue : value

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id={layoutId}>
        <div
          className={cn('segmented-filter', className)}
          role="group"
          aria-label={ariaLabel}
          onMouseLeave={() => setHoveredValue(undefined)}
        >
          {items.map((item) => {
            const selected = item.value === value
            const highlighted = item.value === visualValue
            return (
              <Button
                key={item.value ?? '__all__'}
                type="button"
                aria-pressed={selected}
                aria-label={item.ariaLabel}
                className={cn(
                  'segmented-btn',
                  selected && 'is-active',
                  highlighted && 'is-highlighted',
                )}
                onMouseEnter={() => setHoveredValue(item.value)}
                onFocus={() => setHoveredValue(item.value)}
                onBlur={() => setHoveredValue(undefined)}
                onClick={() =>
                  onChange(
                    item.value === null ? null : selected ? null : item.value,
                  )
                }
              >
                {highlighted && (
                  <motion.span
                    layoutId={`${layoutId}-pill`}
                    className="segmented-active-pill"
                    transition={SLIDE_SPRING}
                    aria-hidden="true"
                  />
                )}
                <span className="segmented-btn-content">
                  <span>{item.label}</span>
                  {item.count !== undefined && (
                    <span className="tag-count" aria-hidden="true">
                      {item.count}
                    </span>
                  )}
                </span>
              </Button>
            )
          })}
        </div>
      </LayoutGroup>
    </MotionConfig>
  )
}
