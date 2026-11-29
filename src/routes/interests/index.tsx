import { createFileRoute, Link } from '@tanstack/react-router'
import { PageHeading } from '../../components/content/PageHeading'
import { interests, site } from '../../lib/content'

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

function InterestsPage() {
  return (
    <div className="content-page">
      <PageHeading
        title="個人興趣"
        description="生活怎麼能只有讀書呢~這裡才是真正能認識我的地方"
      />
      {interests.length > 0 ? (
        <div className="interest-grid">
          {interests.map((item) => (
            <article className="interest-card" key={item.id}>
              <Link
                className="interest-card-link"
                to="/interests/$slug"
                params={{ slug: item.id }}
              >
                <h2>{item.title}</h2>
                <p>{item.description}</p>
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <p className="empty-state">興趣內容正在整理中。</p>
      )}
    </div>
  )
}
