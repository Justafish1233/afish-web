import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight, BookOpen, Gamepad2, Sparkles } from 'lucide-react'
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

function InterestsPage() {
  return (
    <div className="content-page">
      <PageHeading
        enTitle="interest"
        title="個人興趣"
        description="生活怎麼能只有讀書呢~這裡才是真正能認識我的地方"
      />
      {interests.length > 0 ? (
        <div className="interest-grid">
          {interests.map((item) => {
            const meta = getZoneMeta(item)
            return (
              <article className="interest-card" key={item.id}>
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
                    {meta.countLabel && (
                      <span className="interest-zone-pill">
                        {meta.countLabel}
                      </span>
                    )}
                  </div>
                  <h2>{item.title}</h2>
                  <p>{item.description}</p>
                  <span className="interest-card-cta">
                    前往專區 <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </Link>
              </article>
            )
          })}
        </div>
      ) : (
        <p className="empty-state">興趣內容正在整理中。</p>
      )}
    </div>
  )
}
