import { createFileRoute } from '@tanstack/react-router'
import { ExperienceSection } from '../components/content/ExperienceSection'
import { PageHeading } from '../components/content/PageHeading'
import { experience, site } from '../lib/content'

export const Route = createFileRoute('/about')({
  head: () => ({
    meta: [
      { title: `關於我｜${site.name}` },
      {
        name: 'description',
        content: `${site.tagline}。包含學歷、比賽、社團、工作與技能。`,
      },
    ],
  }),
  component: AboutPage,
})

function AboutPage() {
  return (
    <div className="content-page about-page">
      <PageHeading enTitle="about" title="關於我" />
      {site.introduction.length > 0 && (
        <section className="prose-block" aria-label="個人介紹">
          {site.introduction.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
      )}
      <ExperienceSection title="學歷" entries={experience.education} />
      <ExperienceSection title="比賽" entries={experience.competitions} />
      <ExperienceSection title="社團" entries={experience.clubs} />
      <ExperienceSection title="工作" entries={experience.work} />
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
