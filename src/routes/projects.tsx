import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import { PageHeading } from '../components/content/PageHeading'
import { StarRating } from '../components/ui/StarRating'
import { assetUrl, projects, site } from '../lib/content'

export const Route = createFileRoute('/projects')({
  head: () => ({
    meta: [
      { title: `專案｜${site.name}` },
      {
        name: 'description',
        content: `${site.name} 製作與參與過的專案作品。`,
      },
    ],
  }),
  component: ProjectsPage,
})

function ProjectsPage() {
  const [selectedSlug, setSelectedSlug] = useState(projects[0]?.slug ?? '')
  const selected =
    projects.find((item) => item.slug === selectedSlug) ?? projects[0]

  return (
    <div className="content-page">
      <PageHeading
        enTitle="project"
        title="專案"
        description="製作不易，記得點個五星好評owo"
        leadExtra={<StarRating label="為專案頁面評分" />}
      />
      {projects.length > 0 && selected ? (
        <div className="projects-showcase-layout">
          <aside className="projects-nav-list" aria-label="專案清單">
            {projects.map((project) => {
              const isActive = project.slug === selected.slug
              return (
                <button
                  key={project.slug}
                  type="button"
                  aria-pressed={isActive}
                  className={
                    isActive ? 'project-nav-card is-active' : 'project-nav-card'
                  }
                  onClick={() => setSelectedSlug(project.slug)}
                >
                  <strong className="project-nav-title">{project.title}</strong>
                  {project.tags.length > 0 && (
                    <span className="project-nav-tags">
                      {project.tags.join('、')}
                    </span>
                  )}
                </button>
              )
            })}
            {projects.length === 1 && (
              <div className="project-nav-placeholder" aria-hidden="true">
                [下一個專案]
              </div>
            )}
          </aside>

          <article
            className="project-showcase-card"
            aria-label={selected.title}
          >
            <div className="project-cover-frame">
              {selected.image ? (
                <img
                  className="project-cover-img"
                  src={assetUrl(selected.image)}
                  alt={selected.imageAlt ?? selected.title}
                />
              ) : (
                <div className="project-cover-placeholder" aria-hidden="true">
                  <span>[封面圖 16:9]</span>
                </div>
              )}
            </div>

            <div className="project-showcase-body">
              <div className="project-showcase-heading">
                <h2>{selected.title}</h2>
                {selected.date && (
                  <time className="project-showcase-date" dateTime={selected.date}>
                    {selected.date}
                  </time>
                )}
              </div>

              <p className="project-showcase-desc">{selected.description}</p>

              {selected.tags.length > 0 && (
                <ul className="project-showcase-tags" aria-label="使用技術">
                  {selected.tags.map((tag) => (
                    <li key={tag} className="project-tag-pill">
                      {tag}
                    </li>
                  ))}
                </ul>
              )}

              {selected.links.length > 0 && (
                <div className="project-showcase-links">
                  {selected.links.map((link, index) => (
                    <a
                      key={`${selected.slug}-${link.href}`}
                      className={
                        index === 0
                          ? 'project-action-btn is-primary'
                          : 'project-action-btn'
                      }
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </article>
        </div>
      ) : (
        <p className="empty-state">專案內容正在整理中。</p>
      )}
    </div>
  )
}
