import { useEffect, useMemo, useState, type KeyboardEvent } from 'react'
import { LayoutGroup, motion, MotionConfig } from 'motion/react'
import { cn } from '../../lib/utils'
import { Button } from '../ui/button'
import { MarkdownContent } from './MarkdownContent'

export interface MarkdownPart {
  title: string
  body: string
}

const SLIDE_SPRING = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 26,
  mass: 0.75,
}

const FENCE_RE = /^ {0,3}(`{3,}|~{3,})/
const H1_RE = /^#\s+(.+?)\s*#*\s*$/

/** Split Markdown by top-level `#` headings outside fenced code blocks. */
export function splitMarkdownParts(source: string): {
  intro: string
  parts: MarkdownPart[]
} {
  const lines = source.split(/\r?\n/)
  const introLines: string[] = []
  const parts: MarkdownPart[] = []
  let activeFence: { char: string; len: number } | null = null
  let currentTitle: string | null = null
  let currentLines: string[] = []

  for (const line of lines) {
    const fenceMatch = FENCE_RE.exec(line)
    if (fenceMatch) {
      const marker = fenceMatch[1]
      if (!activeFence) {
        activeFence = { char: marker[0], len: marker.length }
      } else if (
        marker[0] === activeFence.char &&
        marker.length >= activeFence.len &&
        line.trim() === marker
      ) {
        activeFence = null
      }
    }

    if (!activeFence) {
      const h1Match = H1_RE.exec(line)
      if (h1Match) {
        if (currentTitle !== null) {
          parts.push({
            title: currentTitle,
            body: currentLines.join('\n').trim(),
          })
        }
        currentTitle = h1Match[1].trim()
        currentLines = []
        continue
      }
    }

    if (currentTitle === null) {
      introLines.push(line)
    } else {
      currentLines.push(line)
    }
  }

  if (currentTitle !== null) {
    parts.push({
      title: currentTitle,
      body: currentLines.join('\n').trim(),
    })
  }

  return {
    intro: introLines.join('\n').trim(),
    parts,
  }
}

function formatPartNum(index: number): string {
  return String(index + 1).padStart(2, '0')
}

export function PartedMarkdown({
  source,
  enabled = false,
}: {
  source: string
  enabled?: boolean
}) {
  const { intro, parts } = useMemo(
    () => (enabled ? splitMarkdownParts(source) : { intro: '', parts: [] }),
    [enabled, source],
  )
  const [activeIndex, setActiveIndex] = useState(0)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  useEffect(() => {
    setActiveIndex(0)
    setHoveredIndex(null)
  }, [source])

  if (!enabled || parts.length < 2) {
    return <MarkdownContent source={source} />
  }

  const safeIndex = Math.min(activeIndex, parts.length - 1)
  const visualIndex = hoveredIndex ?? safeIndex
  const activePart = parts[safeIndex]

  function handleTabKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let nextIndex: number | null = null
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % parts.length
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + parts.length) % parts.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = parts.length - 1
    }

    if (nextIndex !== null) {
      event.preventDefault()
      setActiveIndex(nextIndex)
      document.getElementById(`article-part-tab-${nextIndex}`)?.focus()
    }
  }

  return (
    <div className="article-parts">
      {intro && (
        <div className="article-parts-intro">
          <MarkdownContent source={intro} />
        </div>
      )}

      <div className="article-parts-nav">
        <div className="article-parts-counter" aria-live="polite">
          Part {formatPartNum(safeIndex)} / {formatPartNum(parts.length - 1)}
        </div>

        <MotionConfig reducedMotion="user">
          <LayoutGroup id="article-parts-tabs">
            <div
              className="article-parts-tabs"
              role="tablist"
              aria-label="文章分區"
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {parts.map((part, index) => {
                const isActive = index === safeIndex
                const isHighlighted = index === visualIndex
                const num = formatPartNum(index)
                return (
                  <Button
                    key={`${num}-${part.title}`}
                    type="button"
                    role="tab"
                    id={`article-part-tab-${index}`}
                    aria-selected={isActive}
                    aria-controls="article-part-panel"
                    tabIndex={isActive ? 0 : -1}
                    className={cn(
                      'article-part-tab',
                      isActive && 'is-active',
                      isHighlighted && 'is-highlighted',
                    )}
                    onMouseEnter={() => setHoveredIndex(index)}
                    onFocus={() => setHoveredIndex(index)}
                    onBlur={() => setHoveredIndex(null)}
                    onClick={() => setActiveIndex(index)}
                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                  >
                    {isHighlighted && (
                      <motion.span
                        layoutId="article-part-active-pill"
                        className="article-part-pill"
                        transition={SLIDE_SPRING}
                        aria-hidden="true"
                      />
                    )}
                    {isHighlighted && (
                      <motion.span
                        layoutId="article-part-active-bar"
                        className="article-part-bar"
                        transition={SLIDE_SPRING}
                        aria-hidden="true"
                      />
                    )}
                    <span className="article-part-num">{num}</span>
                    <span className="article-part-title">{part.title}</span>
                  </Button>
                )
              })}
            </div>
          </LayoutGroup>
        </MotionConfig>
      </div>

      <div
        id="article-part-panel"
        role="tabpanel"
        aria-labelledby={`article-part-tab-${safeIndex}`}
        className="article-part-panel"
      >
        <MarkdownContent source={activePart.body} />
      </div>
    </div>
  )
}
