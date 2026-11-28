import { Link } from '@tanstack/react-router'
import type { Article } from '../../lib/content-schema'

export function ArticleCard({ article }: { article: Article }) {
  return (
    <article className="article-card">
      <time dateTime={article.date}>{article.date}</time>
      <div>
        <h2>
          <Link to="/articles/$slug" params={{ slug: article.slug }}>
            {article.title}
          </Link>
        </h2>
        <p>{article.description}</p>
      </div>
    </article>
  )
}
