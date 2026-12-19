import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Gamepad2,
  Quote,
  Star,
} from 'lucide-react'
import { MarkdownContent } from '../../../components/content/MarkdownContent'
import { assetUrl, getGame, getInterest, site } from '../../../lib/content'

export const Route = createFileRoute('/interests/games/$gameId')({
  loader: ({ params }) => {
    const game = getGame(params.gameId)
    if (!game) throw notFound()
    return game
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? '遊戲庫'}｜遊戲｜${site.name}` },
      {
        name: 'description',
        content:
          loaderData?.note ??
          `${loaderData?.title ?? '遊戲'} 的台詞摘錄與遊玩心得。`,
      },
    ],
  }),
  component: GameDetailPage,
})

function resolveCover(src: string): string {
  return /^(https?:|data:|blob:)/i.test(src) ? src : assetUrl(src)
}

function GameDetailPage() {
  const game = Route.useLoaderData()
  const games = getInterest('games')?.gameLibrary ?? []
  const currentIndex = games.findIndex((item) => item.id === game.id)
  const prevGame = currentIndex > 0 ? games[currentIndex - 1] : undefined
  const nextGame =
    currentIndex >= 0 && currentIndex < games.length - 1
      ? games[currentIndex + 1]
      : undefined

  const reviewMarkdown = Array.isArray(game.review)
    ? game.review.join('\n\n')
    : game.review

  return (
    <article className="content-page book-detail-page">
      <Link
        className="back-link"
        to="/interests/$slug"
        params={{ slug: 'games' }}
      >
        <ArrowLeft size={16} aria-hidden="true" /> 回到遊戲庫
      </Link>

      <header className="book-detail-hero">
        {game.cover ? (
          <img
            className="game-detail-cover"
            src={resolveCover(game.cover)}
            alt={`${game.title} 封面`}
          />
        ) : (
          <div className="book-detail-spine" aria-hidden="true">
            <Gamepad2 size={30} />
          </div>
        )}

        <div className="book-detail-meta">
          <div className="shelf-meta-row">
            {game.genre.map((g) => (
              <span key={g} className="shelf-badge">
                {g}
              </span>
            ))}
            {game.status && <span className="shelf-tag">{game.status}</span>}
            {game.platform && (
              <span className="shelf-tag">{game.platform}</span>
            )}
            {game.rating && (
              <span
                className="shelf-rating"
                aria-label={`推薦度 ${game.rating} 顆星（滿分 5 顆）`}
              >
                {Array.from({ length: 5 }, (_, index) => (
                  <Star
                    key={index}
                    size={15}
                    className={
                      index < game.rating! ? 'shelf-star is-lit' : 'shelf-star'
                    }
                    fill={index < game.rating! ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                ))}
              </span>
            )}
          </div>

          <h1>{game.title}</h1>
          {game.link && (
            <a
              className="shelf-link"
              href={game.link.href}
              target={
                /^https?:\/\//i.test(game.link.href) ? '_blank' : undefined
              }
              rel={
                /^https?:\/\//i.test(game.link.href) ? 'noreferrer' : undefined
              }
            >
              {game.link.label}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
        </div>
      </header>

      <section className="content-section book-detail-section">
        <div className="interest-zone-header">
          <h2 className="interest-zone-title">
            <span className="interest-zone-icon" aria-hidden="true">
              <Gamepad2 size={18} />
            </span>
            <span>遊玩心得</span>
          </h2>
        </div>

        {reviewMarkdown || game.note ? (
          <div className="book-review-card">
            {game.note && reviewMarkdown && (
              <p className="book-review-lead">{game.note}</p>
            )}
            {reviewMarkdown ? (
              <MarkdownContent source={reviewMarkdown} />
            ) : (
              <p className="book-review-fallback">{game.note}</p>
            )}
          </div>
        ) : (
          <p className="book-section-empty">遊玩心得整理中。</p>
        )}
      </section>

      {game.quotes.length > 0 && (
        <section className="content-section book-detail-section">
          <div className="interest-zone-header">
            <h2 className="interest-zone-title">
              <span className="interest-zone-icon" aria-hidden="true">
                <Quote size={18} />
              </span>
              <span>遊戲台詞與金句</span>
            </h2>
            <span className="interest-zone-count">
              收錄 {game.quotes.length} 句
            </span>
          </div>

          <ul className="book-quote-list">
            {game.quotes.map((entry, index) => {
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

      {(prevGame || nextGame) && (
        <nav className="book-pager" aria-label="切換遊戲庫作品">
          {prevGame ? (
            <Link
              className="book-pager-link"
              to="/interests/games/$gameId"
              params={{ gameId: prevGame.id }}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span>上一款：{prevGame.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {nextGame && (
            <Link
              className="book-pager-link is-next"
              to="/interests/games/$gameId"
              params={{ gameId: nextGame.id }}
            >
              <span>下一款：{nextGame.title}</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          )}
        </nav>
      )}
    </article>
  )
}
