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
        {article.tags.length > 0 && (
          <ul className="tag-list" aria-label={`${article.title} 的標籤`}>
            {article.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}
