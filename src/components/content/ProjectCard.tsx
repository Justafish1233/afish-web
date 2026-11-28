import type { Project } from '../../lib/content-schema'

export function ProjectCard({ project }: { project: Project; index?: number }) {
  return (
    <article className="project-card">
      <h2>{project.title}</h2>
      <p>{project.description}</p>
      {project.tags.length > 0 && (
        <ul className="tag-list" aria-label={`${project.title} 使用的技術`}>
          {project.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      )}
      {project.links.length > 0 && (
        <ul className="inline-links">
          {project.links.map((link) => {
            const external = /^https?:\/\//i.test(link.href)
            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noreferrer' : undefined}
                >
                  {link.label}
                </a>
              </li>
            )
          })}
        </ul>
      )}
    </article>
  )
}
