import { createFileRoute } from '@tanstack/react-router'
import { PageHeading } from '../components/content/PageHeading'
import { ProjectCard } from '../components/content/ProjectCard'
import { projects, site } from '../lib/content'

export const Route = createFileRoute('/projects')({
  head: () => ({
    meta: [
      { title: `專案｜${site.name}` },
      {
        name: 'description',
        content: `${site.name} 正在做的事、完成的作品，以及一路學到的內容。`,
      },
    ],
  }),
  component: ProjectsPage,
})

function ProjectsPage() {
  return (
    <div className="content-page">
      <PageHeading
        eyebrow="SELECTED WORK"
        title="專案"
        description="正在做的事、完成的作品，以及一路學到的內容。"
      />
      {projects.length > 0 ? (
        <div className="project-list">
          {projects.map((project, index) => (
            <ProjectCard key={project.slug} project={project} index={index} />
          ))}
        </div>
      ) : (
        <p className="empty-state">專案內容正在整理中。</p>
      )}
    </div>
  )
}
