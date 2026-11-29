import { createFileRoute } from '@tanstack/react-router'
import { PageHeading } from '../components/content/PageHeading'
import { ProjectCard } from '../components/content/ProjectCard'
import { StarRating } from '../components/ui/StarRating'
import { projects, site } from '../lib/content'

export const Route = createFileRoute('/projects')({
  head: () => ({
    meta: [
      { title: `專案｜${site.name}` },
      {
        name: 'description',
        content: `${site.name} 製作不易，記得點個五星好評owo`,
      },
    ],
  }),
  component: ProjectsPage,
})

function ProjectsPage() {
  return (
    <div className="content-page">
      <PageHeading
        title="專案"
        description="製作不易，記得點個五星好評owo"
        leadExtra={<StarRating label="為專案頁面評分" />}
      />
      {projects.length > 0 ? (
        <div className="project-list">
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      ) : (
        <p className="empty-state">專案內容正在整理中。</p>
      )}
    </div>
  )
}
