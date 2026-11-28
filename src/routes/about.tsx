import { createFileRoute } from '@tanstack/react-router'
import { PageHeading } from '../components/content/PageHeading'
import { experience, site } from '../lib/content'
import type { ExperienceEntry } from '../lib/content-schema'

export const Route = createFileRoute('/about')({
  head: () => ({
    meta: [
      { title: `關於我｜${site.name}` },
      {
        name: 'description',
        content: `${site.tagline}。包含個人介紹、學歷、工作、社團、比賽與技能。`,
      },
    ],
  }),
  component: AboutPage,
})

function Timeline({
  title,
  entries,
}: {
  title: string
  entries: ExperienceEntry[]
}) {
  if (entries.length === 0) return null

  return (
    <section className="content-section">
      <h2>{title}</h2>
      <ol className="timeline">
        {entries.map((entry) => (
          <li key={entry.id}>
            {entry.period && <time>{entry.period}</time>}
            <h3>{entry.title}</h3>
            {entry.organization && <p className="muted">{entry.organization}</p>}
            {entry.description && <p>{entry.description}</p>}
            {entry.details.length > 0 && (
              <ul className="timeline-details">
                {entry.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}

function AboutPage() {
  return (
    <div className="content-page">
      <PageHeading title="關於我" description={site.tagline} />
      {site.introduction.length > 0 ? (
        <section className="prose-block" aria-label="個人介紹">
          {site.introduction.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
      ) : (
        <p className="empty-state">個人介紹正在整理中。</p>
      )}
      {site.aliases.length > 0 && (
        <p className="alias-note">你也可能聽過這些名字：{site.aliases.join('、')}</p>
      )}
      <Timeline title="學歷" entries={experience.education} />
      <Timeline title="工作" entries={experience.work} />
      <Timeline title="社團" entries={experience.clubs} />
      <Timeline title="比賽" entries={experience.competitions} />
      {experience.skills.length > 0 && (
        <section className="content-section">
          <h2>技能</h2>
          <dl className="skill-list">
            {experience.skills.map((skill) => (
              <div key={skill.category}>
                <dt>{skill.category}</dt>
                <dd>{skill.items.join('、')}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  )
}
