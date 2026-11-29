import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { PageHeading } from '../../components/content/PageHeading'
import { getInterest, site } from '../../lib/content'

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

function InterestDetailPage() {
  const interest = Route.useLoaderData()
  const hasContent =
    interest.paragraphs.length > 0 ||
    interest.details.length > 0 ||
    interest.links.length > 0

  return (
    <div className="content-page">
      <Link className="back-link" to="/interests">
        <ArrowLeft size={16} aria-hidden="true" /> 回到個人興趣
      </Link>
      <PageHeading title={interest.title} description={interest.description} />

      {interest.paragraphs.length > 0 && (
        <section className="prose-block interest-detail-prose">
          {interest.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
      )}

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

      {!hasContent && (
        <p className="empty-state">更多 {interest.title} 內容正在整理中。</p>
      )}
    </div>
  )
}
