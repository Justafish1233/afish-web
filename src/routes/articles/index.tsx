import { createFileRoute } from '@tanstack/react-router'
import { ArticleCard } from '../../components/content/ArticleCard'
import { PageHeading } from '../../components/content/PageHeading'
import { articles, site } from '../../lib/content'

export const Route = createFileRoute('/articles/')({
  head: () => ({
    meta: [
      { title: `文章｜${site.name}` },
      { name: 'description', content: `${site.name} 的學習筆記、心得與想法。` },
    ],
  }),
  component: ArticlesPage,
})

function ArticlesPage() {
  return (
    <div className="content-page">
      <PageHeading
        eyebrow="NOTES & STORIES"
        title="文章"
        description="學習筆記、心得與想法，新的在最上面。"
      />
      {articles.length > 0 ? (
        <div className="article-list">
          {articles.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      ) : (
        <p className="empty-state">文章即將在這裡和你見面。</p>
      )}
    </div>
  )
}
