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
        content: `${site.tagline}。包含個人介紹、學歷、工作、社團、比賽與技能。`,
      },
    ],
  }),
  component: AboutPage,
})

function AboutPage() {
  return (
    <div className="content-page">
      <PageHeading title="關於我" description={site.taglineLines} />
      {site.introduction.length > 0 && (
        <section className="prose-block" aria-label="個人介紹">
          {site.introduction.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
      )}
      {site.aliases.length > 0 && (
        <p className="alias-note">你也可能聽過這些名字：{site.aliases.join('、')}</p>
      )}
      <ExperienceSection title="學歷" entries={experience.education} />
      <ExperienceSection title="工作" entries={experience.work} />
      <ExperienceSection title="社團" entries={experience.clubs} />
      <ExperienceSection title="比賽" entries={experience.competitions} />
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
