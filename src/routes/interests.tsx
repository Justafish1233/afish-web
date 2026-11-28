import { createFileRoute } from '@tanstack/react-router'
import { PageHeading } from '../components/content/PageHeading'
import { interests, site } from '../lib/content'

export const Route = createFileRoute('/interests')({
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
        description="工作之外，也留一點時間給好奇心。"
      />
      {interests.length > 0 ? (
        <div className="interest-grid">
          {interests.map((item) => (
            <article className="interest-card" key={item.id}>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      ) : (
        <p className="empty-state">興趣內容正在整理中。</p>
      )}
    </div>
  )
}
