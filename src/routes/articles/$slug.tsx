import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { PartedMarkdown } from '../../components/content/PartedMarkdown'
import { assetUrl, countArticleWords, getArticle, site } from '../../lib/content'

export const Route = createFileRoute('/articles/$slug')({
  loader: ({ params }) => {
    const article = getArticle(params.slug)
    if (!article) throw notFound()
    return article
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? '文章'}｜${site.name}` },
      {
        name: 'description',
        content: loaderData?.description ?? `${site.name} 的文章。`,
      },
    ],
  }),
  component: ArticlePage,
})

function ArticlePage() {
  const article = Route.useLoaderData()
  const wordCount = countArticleWords(article.body)

  return (
    <article className="article-page">
      <Link className="back-link" to="/articles">
        <ArrowLeft size={16} aria-hidden="true" /> 回到文章列表
      </Link>
      <header className="article-heading">
        <h1>{article.title}</h1>
        <p className="article-meta">
          <time dateTime={article.date}>{article.date}</time>
          <span aria-hidden="true">·</span>
          {article.description}
        </p>
        {article.tags.length > 0 && (
          <ul className="tag-list article-tags" aria-label="文章標籤">
            {article.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        )}
      </header>
      {article.image && (
        <img
          className="article-cover"
          src={assetUrl(article.image)}
          alt={article.imageAlt ?? ''}
          loading="eager"
        />
      )}
      <PartedMarkdown source={article.body} enabled={article.parts} />
      <footer className="article-footer">
        <span>總字數：{wordCount.toLocaleString('zh-TW')} 字</span>
      </footer>
    </article>
  )
}
