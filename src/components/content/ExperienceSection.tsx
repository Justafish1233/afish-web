import { Collapsible } from '@base-ui/react/collapsible'
import { ChevronDown } from 'lucide-react'
import type { ExperienceDetail, ExperienceEntry } from '../../lib/content-schema'

function DetailItem({ detail }: { detail: ExperienceDetail }) {
  if (typeof detail === 'string') {
    return <li>{detail}</li>
  }
  return (
    <li className="timeline-detail-with-period">
      {detail.period && (
        <time className="experience-time">{detail.period}</time>
      )}
      <span>{detail.text}</span>
    </li>
  )
}

function EntryDetails({ entry }: { entry: ExperienceEntry }) {
  return (
    <div className="experience-details">
      {entry.organization && <p className="muted">{entry.organization}</p>}
      {entry.description && <p>{entry.description}</p>}
      {entry.details.length > 0 && (
        <ul className="timeline-details">
          {entry.details.map((detail) => {
            const key =
              typeof detail === 'string'
                ? detail
                : `${detail.period ?? ''}-${detail.text}`
            return <DetailItem key={key} detail={detail} />
          })}
        </ul>
      )}
    </div>
  )
}

export function ExperienceSection({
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
        {entries.map((entry) => {
          const hasExtra = Boolean(
            entry.organization || entry.description || entry.details.length > 0,
          )

          if (!hasExtra) {
            return (
              <li key={entry.id} className="timeline-item">
                {entry.period && (
                  <time className="experience-time">{entry.period}</time>
                )}
                <h3 className="timeline-title">{entry.title}</h3>
              </li>
            )
          }

          return (
            <li key={entry.id} className="timeline-item">
              <Collapsible.Root defaultOpen>
                <Collapsible.Trigger className="timeline-trigger">
                  <span className="timeline-trigger-header">
                    <span className="timeline-heading-group">
                      {entry.period && (
                        <time className="experience-time">{entry.period}</time>
                      )}
                      <h3 className="timeline-title">{entry.title}</h3>
                    </span>
                    <ChevronDown
                      className="experience-chevron"
                      size={16}
                      aria-hidden="true"
                    />
                  </span>
                </Collapsible.Trigger>
                <Collapsible.Panel className="experience-panel">
                  <div className="timeline-panel-body">
                    <EntryDetails entry={entry} />
                  </div>
                </Collapsible.Panel>
              </Collapsible.Root>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
