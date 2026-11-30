import { useState, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Gamepad2,
  Heart,
  Quote,
  Sparkles,
  Star,
} from 'lucide-react'
import { assetUrl } from '../../lib/content'
import type { BookItem, GameItem, VtuberItem } from '../../lib/content-schema'
import { Button } from '../ui/button'

function resolveAssetOrUrl(src: string): string {
  return /^(https?:|data:|blob:)/i.test(src) ? src : assetUrl(src)
}

function StatusFilterBar({
  values,
  selected,
  totalCount,
  label,
  onSelect,
}: {
  values: string[]
  selected: string | null
  totalCount: number
  label: string
  onSelect: (next: string | null) => void
}) {
  const counts = new Map<string, number>()
  for (const val of values) {
    counts.set(val, (counts.get(val) ?? 0) + 1)
  }
  const uniqueValues = Array.from(counts.keys())
  if (uniqueValues.length === 0) return null

  return (
    <div className="tag-filter" role="group" aria-label={label}>
      <Button
        type="button"
        aria-pressed={selected === null}
        className={selected === null ? 'is-active' : undefined}
        onClick={() => onSelect(null)}
      >
        <span>全部</span>
        <span className="tag-count" aria-hidden="true">
          {totalCount}
        </span>
      </Button>
      {uniqueValues.map((item) => {
        const active = selected === item
        const count = counts.get(item) ?? 0
        return (
          <Button
            key={item}
            type="button"
            aria-pressed={active}
            className={active ? 'is-active' : undefined}
            onClick={() => onSelect(active ? null : item)}
          >
            <span>{item}</span>
            <span className="tag-count" aria-hidden="true">
              {count}
            </span>
          </Button>
        )
      })}
    </div>
  )
}

function RatingDots({ rating }: { rating?: number }) {
  if (!rating) return null
  return (
    <span className="shelf-rating" aria-label={`推薦度 ${rating} 顆星（滿分 5 顆）`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          size={13}
          className={index < rating ? 'shelf-star is-lit' : 'shelf-star'}
          fill={index < rating ? 'currentColor' : 'none'}
          aria-hidden="true"
        />
      ))}
    </span>
  )
}

function ZoneShell({
  icon,
  title,
  countText,
  children,
}: {
  icon: ReactNode
  title: string
  countText: string
  children: ReactNode
}) {
  return (
    <section className="content-section interest-zone">
      <div className="interest-zone-header">
        <h2 className="interest-zone-title">
          <span className="interest-zone-icon" aria-hidden="true">
            {icon}
          </span>
          <span>{title}</span>
        </h2>
        <span className="interest-zone-count">{countText}</span>
      </div>
      {children}
    </section>
  )
}

export function BookshelfSection({ books }: { books: BookItem[] }) {
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null)

  const statuses = books
    .map((book) => book.status)
    .filter((status): status is string => Boolean(status))
  const visibleBooks = selectedStatus
    ? books.filter((book) => book.status === selectedStatus)
    : books

  return (
    <ZoneShell
      icon={<BookOpen size={19} />}
      title="書櫃"
      countText={`共 ${books.length} 本`}
    >
      {books.length === 0 ? (
        <div className="shelf-empty-showcase">
          <div className="shelf-empty-spines" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
          <p className="shelf-empty-title">書櫃擺設準備中</p>
          <p className="shelf-empty-desc">
            之後會把看過的小說、喜歡的作品與閱讀心得一本本放上書架。
          </p>
        </div>
      ) : (
        <>
          <StatusFilterBar
            values={statuses}
            selected={selectedStatus}
            totalCount={books.length}
            label="依閱讀狀態篩選書櫃"
            onSelect={setSelectedStatus}
          />
          <div className="bookshelf-grid">
            {visibleBooks.map((book) => (
              <article key={book.id} className="bookshelf-card">
                <Link
                  className="bookshelf-card-link"
                  to="/interests/reading/$bookId"
                  params={{ bookId: book.id }}
                >
                  {book.cover ? (
                    <img
                      className="bookshelf-cover"
                      src={resolveAssetOrUrl(book.cover)}
                      alt={`${book.title} 封面`}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <div className="bookshelf-spine-mark" aria-hidden="true">
                      <BookOpen size={20} />
                    </div>
                  )}
                  <div className="bookshelf-body">
                    <div className="shelf-meta-row">
                      {book.status && (
                        <span className="shelf-badge">{book.status}</span>
                      )}
                      {book.category && (
                        <span className="shelf-tag">{book.category}</span>
                      )}
                      {book.quotes.length > 0 && (
                        <span className="shelf-tag shelf-quote-count">
                          <Quote size={11} aria-hidden="true" />
                          {book.quotes.length} 句摘錄
                        </span>
                      )}
                      <RatingDots rating={book.rating} />
                    </div>
                    <h3>{book.title}</h3>
                    {book.author && (
                      <p className="shelf-submeta">作者：{book.author}</p>
                    )}
                    {book.note && <p className="shelf-note">{book.note}</p>}
                    <span className="bookshelf-card-cta">
                      閱讀書摘與完整書評{' '}
                      <ArrowRight size={14} aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </>
      )}
    </ZoneShell>
  )
}

export function GameLibrarySection({ games }: { games: GameItem[] }) {
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null)

  const statuses = games
    .map((game) => game.status)
    .filter((status): status is string => Boolean(status))
  const visibleGames = selectedStatus
    ? games.filter((game) => game.status === selectedStatus)
    : games

  return (
    <ZoneShell
      icon={<Gamepad2 size={19} />}
      title="遊戲庫"
      countText={`共 ${games.length} 款`}
    >
      {games.length === 0 ? (
        <div className="shelf-empty-showcase">
          <div className="shelf-empty-icon" aria-hidden="true">
            <Gamepad2 size={24} />
          </div>
          <p className="shelf-empty-title">遊戲庫整理中</p>
          <p className="shelf-empty-desc">
            之後會陸續收錄喜歡玩的劇情向作品與多人同樂遊戲紀錄。
          </p>
        </div>
      ) : (
        <>
          <StatusFilterBar
            values={statuses}
            selected={selectedStatus}
            totalCount={games.length}
            label="依遊玩狀態篩選遊戲庫"
            onSelect={setSelectedStatus}
          />
          <div className="game-library-grid">
            {visibleGames.map((game) => (
              <article key={game.id} className="game-card">
                {game.cover && (
                  <img
                    className="game-cover"
                    src={resolveAssetOrUrl(game.cover)}
                    alt={`${game.title} 圖片`}
                    loading="lazy"
                    decoding="async"
                  />
                )}
                <div className="game-card-body">
                  <div className="shelf-meta-row">
                    {game.status && (
                      <span className="shelf-badge">{game.status}</span>
                    )}
                    {game.platform && (
                      <span className="shelf-tag">{game.platform}</span>
                    )}
                    {game.genre && (
                      <span className="shelf-tag">{game.genre}</span>
                    )}
                  </div>
                  <div className="game-title-row">
                    <h3>{game.title}</h3>
                    <RatingDots rating={game.rating} />
                  </div>
                  {game.note && <p className="shelf-note">{game.note}</p>}
                  {game.link && (
                    <a
                      className="shelf-link"
                      href={game.link.href}
                      target={
                        /^https?:\/\//i.test(game.link.href)
                          ? '_blank'
                          : undefined
                      }
                      rel={
                        /^https?:\/\//i.test(game.link.href)
                          ? 'noreferrer'
                          : undefined
                      }
                    >
                      {game.link.label}
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </ZoneShell>
  )
}

export function VtuberSection({ vtubers }: { vtubers: VtuberItem[] }) {
  return (
    <ZoneShell
      icon={<Sparkles size={19} />}
      title="推坑與追 V 專區"
      countText={`共 ${vtubers.length} 位`}
    >
      {vtubers.length === 0 ? (
        <div className="shelf-empty-showcase">
          <div className="shelf-empty-icon" aria-hidden="true">
            <Sparkles size={24} />
          </div>
          <p className="shelf-empty-title">Vtuber 專區整理中</p>
          <p className="shelf-empty-desc">
            之後會把喜歡的推、推薦片段與追台日常心得放進來。
          </p>
        </div>
      ) : (
        <div className="vtuber-grid">
          {vtubers.map((vtuber) => (
            <article key={vtuber.id} className="vtuber-card">
              <div className="vtuber-card-head">
                {vtuber.avatar ? (
                  <img
                    className="vtuber-avatar"
                    src={resolveAssetOrUrl(vtuber.avatar)}
                    alt={`${vtuber.name} 頭像`}
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <div className="vtuber-avatar-placeholder" aria-hidden="true">
                    <Sparkles size={20} />
                  </div>
                )}
                <div className="vtuber-identity">
                  <div className="vtuber-name-row">
                    <h3>{vtuber.name}</h3>
                    {vtuber.oshi && (
                      <span className="shelf-badge is-oshi">
                        <Heart size={11} fill="currentColor" aria-hidden="true" />
                        主推
                      </span>
                    )}
                  </div>
                  {vtuber.affiliation && (
                    <p className="shelf-submeta">{vtuber.affiliation}</p>
                  )}
                </div>
              </div>
              {vtuber.tags.length > 0 && (
                <ul className="tag-list" aria-label="直播特色">
                  {vtuber.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              )}
              {vtuber.note && <p className="shelf-note">{vtuber.note}</p>}
              {vtuber.links.length > 0 && (
                <ul className="inline-links vtuber-links">
                  {vtuber.links.map((link) => {
                    const external = /^https?:\/\//i.test(link.href)
                    return (
                      <li key={link.href}>
                        <a
                          href={link.href}
                          target={external ? '_blank' : undefined}
                          rel={external ? 'noreferrer' : undefined}
                        >
                          {link.label}
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                      </li>
                    )
                  })}
                </ul>
              )}
            </article>
          ))}
        </div>
      )}
    </ZoneShell>
  )
}
