import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Quote, Star } from 'lucide-react'
import { MarkdownContent } from '../../../components/content/MarkdownContent'
import { assetUrl, getBook, getInterest, site } from '../../../lib/content'

export const Route = createFileRoute('/interests/reading/$bookId')({
  loader: ({ params }) => {
    const book = getBook(params.bookId)
    if (!book) throw notFound()
    return book
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? '書櫃'}｜閱讀｜${site.name}` },
      {
        name: 'description',
        content:
          loaderData?.note ??
          `${loaderData?.title ?? '書籍'} 的書摘句子與閱讀心得。`,
      },
    ],
  }),
  component: BookDetailPage,
})

function resolveCover(src: string): string {
  return /^(https?:|data:|blob:)/i.test(src) ? src : assetUrl(src)
}

function BookDetailPage() {
  const book = Route.useLoaderData()
  const books = getInterest('reading')?.bookshelf ?? []
  const currentIndex = books.findIndex((item) => item.id === book.id)
  const prevBook = currentIndex > 0 ? books[currentIndex - 1] : undefined
  const nextBook =
    currentIndex >= 0 && currentIndex < books.length - 1
      ? books[currentIndex + 1]
      : undefined

  const reviewMarkdown = Array.isArray(book.review)
    ? book.review.join('\n\n')
    : book.review

  return (
    <article className="content-page book-detail-page">
      <Link
        className="back-link"
        to="/interests/$slug"
        params={{ slug: 'reading' }}
      >
        <ArrowLeft size={16} aria-hidden="true" /> 回到書櫃
      </Link>

      <header className="book-detail-hero">
        {book.cover ? (
          <img
            className="book-detail-cover"
            src={resolveCover(book.cover)}
            alt={`${book.title} 封面`}
          />
        ) : (
          <div className="book-detail-spine" aria-hidden="true">
            <BookOpen size={30} />
          </div>
        )}

        <div className="book-detail-meta">
          <div className="shelf-meta-row">
            {book.status && <span className="shelf-badge">{book.status}</span>}
            {book.category.map((cat) => (
              <span key={cat} className="shelf-tag">
                {cat}
              </span>
            ))}
            {book.rating && (
              <span
                className="shelf-rating"
                aria-label={`推薦度 ${book.rating} 顆星（滿分 5 顆）`}
              >
                {Array.from({ length: 5 }, (_, index) => (
                  <Star
                    key={index}
                    size={15}
                    className={
                      index < book.rating! ? 'shelf-star is-lit' : 'shelf-star'
                    }
                    fill={index < book.rating! ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                ))}
              </span>
            )}
          </div>

          <h1>{book.title}</h1>
          {book.author && (
            <p className="book-detail-author">作者：{book.author}</p>
          )}
          {book.link && (
            <a
              className="shelf-link"
              href={book.link.href}
              target={
                /^https?:\/\//i.test(book.link.href) ? '_blank' : undefined
              }
              rel={
                /^https?:\/\//i.test(book.link.href) ? 'noreferrer' : undefined
              }
            >
              {book.link.label}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
        </div>
      </header>

      <section className="content-section book-detail-section">
        <div className="interest-zone-header">
          <h2 className="interest-zone-title">
            <span className="interest-zone-icon" aria-hidden="true">
              <BookOpen size={18} />
            </span>
            <span>書評與心得</span>
          </h2>
        </div>

        {reviewMarkdown || book.note ? (
          <div className="book-review-card">
            {book.note && reviewMarkdown && (
              <p className="book-review-lead">{book.note}</p>
            )}
            {reviewMarkdown ? (
              <MarkdownContent source={reviewMarkdown} />
            ) : (
              <p className="book-review-fallback">{book.note}</p>
            )}
          </div>
        ) : (
          <p className="book-section-empty">書評整理中。</p>
        )}
      </section>

      {book.quotes.length > 0 && (
        <section className="content-section book-detail-section">
          <div className="interest-zone-header">
            <h2 className="interest-zone-title">
              <span className="interest-zone-icon" aria-hidden="true">
                <Quote size={18} />
              </span>
              <span>書中句子</span>
            </h2>
            <span className="interest-zone-count">
              收錄 {book.quotes.length} 句
            </span>
          </div>

          <ul className="book-quote-list">
            {book.quotes.map((entry, index) => {
              const quote =
                typeof entry === 'string' ? { text: entry } : entry
              return (
                <li
                  key={`${index}-${quote.text.slice(0, 16)}`}
                  className="book-quote-card"
                >
                  <blockquote className="book-quote-text">
                    「{quote.text}」
                  </blockquote>
                  {(quote.page || quote.note) && (
                    <div className="book-quote-meta">
                      {quote.page && (
                        <span className="book-quote-page">{quote.page}</span>
                      )}
                      {quote.note && (
                        <p className="book-quote-note">{quote.note}</p>
                      )}
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {(prevBook || nextBook) && (
        <nav className="book-pager" aria-label="切換書櫃書籍">
          {prevBook ? (
            <Link
              className="book-pager-link"
              to="/interests/reading/$bookId"
              params={{ bookId: prevBook.id }}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span>上一本：{prevBook.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {nextBook && (
            <Link
              className="book-pager-link is-next"
              to="/interests/reading/$bookId"
              params={{ bookId: nextBook.id }}
            >
              <span>下一本：{nextBook.title}</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          )}
        </nav>
      )}
    </article>
  )
}
