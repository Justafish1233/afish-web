import type { Project } from '../../lib/content-schema'

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="project-card">
      <h2>{project.title}</h2>
      <p>{project.description}</p>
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
