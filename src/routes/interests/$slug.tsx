import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { ArrowLeft, ArrowUpRight, BookOpen, Gamepad2, Sparkles } from 'lucide-react'
import {
  BookshelfSection,
  GameLibrarySection,
  VtuberSection,
} from '../../components/content/InterestZones'
import { PageHeading } from '../../components/content/PageHeading'
import { getInterest, interests, site } from '../../lib/content'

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

function InterestDetailPage() {
  const interest = Route.useLoaderData()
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
          <nav className="interest-zone-tabs" aria-label="切換興趣專區">
            {interests.map((item) => (
              <Link
                key={item.id}
                to="/interests/$slug"
                params={{ slug: item.id }}
                className={
                  item.id === interest.id
                    ? 'interest-zone-tab is-active'
                    : 'interest-zone-tab'
                }
              >
                {getZoneTabIcon(item.id)}
                <span>{item.title}</span>
              </Link>
            ))}
          </nav>
        )}
      </div>

      <PageHeading title={interest.title} description={interest.description} />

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
