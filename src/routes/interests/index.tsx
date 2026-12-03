import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight, BookOpen, Gamepad2, Sparkles } from 'lucide-react'
import { motion, MotionConfig, useReducedMotion } from 'motion/react'
import { PageHeading } from '../../components/content/PageHeading'
import { interests, site } from '../../lib/content'
import type { Interest } from '../../lib/content-schema'

export const Route = createFileRoute('/interests/')({
  head: () => ({
    meta: [
      { title: `個人興趣｜${site.name}` },
      {
        name: 'description',
        content: `${site.name} 在工作之外感興趣的事與好奇心。`,
      },
    ],
  }),
  component: InterestsPage,
})

function getZoneMeta(item: Interest) {
  switch (item.id) {
    case 'reading':
      return {
        icon: <BookOpen size={20} aria-hidden="true" />,
        zoneLabel: '書櫃專區',
        countLabel: `收錄 ${item.bookshelf.length} 本`,
      }
    case 'games':
      return {
        icon: <Gamepad2 size={20} aria-hidden="true" />,
        zoneLabel: '遊戲庫專區',
        countLabel: `收錄 ${item.gameLibrary.length} 款`,
      }
    case 'vtuber':
      return {
        icon: <Sparkles size={20} aria-hidden="true" />,
        zoneLabel: '追 V 專區',
        countLabel: `收錄 ${item.vtubers.length} 位`,
      }
    default:
      return {
        icon: <Sparkles size={20} aria-hidden="true" />,
        zoneLabel: '興趣專區',
        countLabel: undefined,
      }
  }
}

const BUBBLE_FLOAT_TIMINGS = [
  { duration: 4.4, delay: 0, offsetY: -10 },
  { duration: 5.1, delay: 0.6, offsetY: -13 },
  { duration: 4.7, delay: 1.1, offsetY: -9 },
] as const

function InterestsPage() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <div className="content-page">
      <PageHeading
        enTitle="interest"
        title="個人興趣"
        description="生活怎麼能只有讀書呢~這裡才是真正能認識我的地方"
      />
      {interests.length > 0 ? (
        <MotionConfig reducedMotion="user">
          <div className="interest-grid interest-bubbles-stage">
            {interests.map((item, index) => {
              const meta = getZoneMeta(item)
              const timing =
                BUBBLE_FLOAT_TIMINGS[index % BUBBLE_FLOAT_TIMINGS.length]
              return (
                <motion.article
                  key={item.id}
                  className={`interest-card interest-bubble-card is-slot-${index % 3}`}
                  animate={
                    shouldReduceMotion
                      ? undefined
                      : { y: [0, timing.offsetY, 0] }
                  }
                  transition={
                    shouldReduceMotion
                      ? undefined
                      : {
                          duration: timing.duration,
                          delay: timing.delay,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }
                  }
                  whileHover={
                    shouldReduceMotion ? undefined : { scale: 1.045, y: -10 }
                  }
                >
                  <span
                    className="interest-mini-bubble is-a"
                    aria-hidden="true"
                  />
                  <span
                    className="interest-mini-bubble is-b"
                    aria-hidden="true"
                  />
                  <Link
                    className="interest-card-link"
                    to="/interests/$slug"
                    params={{ slug: item.id }}
                  >
                    <div className="interest-card-top">
                      <span className="interest-card-icon">{meta.icon}</span>
                      <span className="interest-zone-badge">
                        {meta.zoneLabel}
                      </span>
                    </div>
                    <h2>{item.title}</h2>
                    {meta.countLabel && (
                      <span className="interest-zone-pill">
                        {meta.countLabel}
                      </span>
                    )}
                    <p>{item.description}</p>
                    <span className="interest-card-cta">
                      前往專區 <ArrowRight size={14} aria-hidden="true" />
                    </span>
                  </Link>
                </motion.article>
              )
            })}
          </div>
        </MotionConfig>
      ) : (
        <p className="empty-state">興趣內容正在整理中。</p>
      )}
    </div>
  )
}
