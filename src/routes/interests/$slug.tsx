import { useState } from 'react'
import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { ArrowLeft, ArrowUpRight, BookOpen, Gamepad2, Sparkles } from 'lucide-react'
import { LayoutGroup, motion, MotionConfig } from 'motion/react'
import {
  BookshelfSection,
  GameLibrarySection,
  VtuberSection,
} from '../../components/content/InterestZones'
import { PageHeading } from '../../components/content/PageHeading'
import { getInterest, interests, site } from '../../lib/content'
import { cn } from '../../lib/utils'

export const Route = createFileRoute('/interests/$slug')({
  loader: ({ params }) => {
    const interest = getInterest(params.slug)
    if (!interest) throw notFound()
    return interest
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? '個人興趣'}｜${site.name}` },
      {
        name: 'description',
        content: loaderData?.description ?? `${site.name} 的個人興趣紀錄。`,
      },
    ],
  }),
  component: InterestDetailPage,
})

function getZoneTabIcon(id: string) {
  switch (id) {
    case 'reading':
      return <BookOpen size={15} aria-hidden="true" />
    case 'games':
      return <Gamepad2 size={15} aria-hidden="true" />
    default:
      return <Sparkles size={15} aria-hidden="true" />
  }
}

const TAB_SLIDE_SPRING = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 22,
  mass: 0.75,
}

function InterestDetailPage() {
  const interest = Route.useLoaderData()
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const visualId = hoveredId ?? interest.id
  const isReading = interest.id === 'reading' || interest.bookshelf.length > 0
  const isGames = interest.id === 'games' || interest.gameLibrary.length > 0
  const isVtuber = interest.id === 'vtuber' || interest.vtubers.length > 0
  const hasDedicatedZone = isReading || isGames || isVtuber
  const hasGenericContent =
    interest.paragraphs.length > 0 ||
    interest.details.length > 0 ||
    interest.links.length > 0

  return (
    <div className="content-page">
      <div className="interest-detail-nav">
        <Link className="back-link" to="/interests">
          <ArrowLeft size={16} aria-hidden="true" /> 回到個人興趣
        </Link>
        {interests.length > 1 && (
          <MotionConfig reducedMotion="user">
            <LayoutGroup id="interest-zone-tabs">
              <nav
                className="interest-zone-tabs"
                aria-label="切換興趣專區"
                onMouseLeave={() => setHoveredId(null)}
              >
                {interests.map((item) => {
                  const selected = item.id === interest.id
                  const highlighted = item.id === visualId
                  return (
                    <Link
                      key={item.id}
                      to="/interests/$slug"
                      params={{ slug: item.id }}
                      className={cn(
                        'interest-zone-tab',
                        selected && 'is-active',
                        highlighted && 'is-highlighted',
                      )}
                      onMouseEnter={() => setHoveredId(item.id)}
                      onFocus={() => setHoveredId(item.id)}
                      onBlur={() => setHoveredId(null)}
                    >
                      {highlighted && (
                        <motion.span
                          layoutId="interest-zone-tabs-pill"
                          className="segmented-active-pill"
                          transition={TAB_SLIDE_SPRING}
                          aria-hidden="true"
                        />
                      )}
                      <span className="segmented-btn-content">
                        {getZoneTabIcon(item.id)}
                        <span>{item.title}</span>
                      </span>
                    </Link>
                  )
                })}
              </nav>
            </LayoutGroup>
          </MotionConfig>
        )}
      </div>

      <PageHeading
        enTitle={interest.id}
        title={interest.title}
        description={interest.description}
      />

      {interest.paragraphs.length > 0 && (
        <section className="prose-block interest-detail-prose">
          {interest.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
      )}

      {isReading && <BookshelfSection books={interest.bookshelf} />}
      {isGames && <GameLibrarySection games={interest.gameLibrary} />}
      {isVtuber && <VtuberSection vtubers={interest.vtubers} />}

      {interest.details.length > 0 && (
        <section className="content-section">
          <ul className="timeline-details">
            {interest.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        </section>
      )}

      {interest.links.length > 0 && (
        <section className="content-section">
          <ul className="inline-links">
            {interest.links.map((link) => {
              const external = /^https?:\/\//i.test(link.href)
              return (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noreferrer' : undefined}
                  >
                    {link.label}
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {!hasDedicatedZone && !hasGenericContent && (
        <p className="empty-state">更多 {interest.title} 內容正在整理中。</p>
      )}
    </div>
  )
}
