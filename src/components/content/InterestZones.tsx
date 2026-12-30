import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Gamepad2,
  Heart,
  Sparkles,
  Star,
} from 'lucide-react'
import {
  motion,
  MotionConfig,
  Reorder,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react'
import { assetUrl } from '../../lib/content'
import type { BookItem, GameItem, VtuberItem } from '../../lib/content-schema'
import {
  SegmentedFilter,
  type SegmentedFilterItem,
} from '../ui/SegmentedFilter'

function StatusFilterBar({
  values,
  selected,
  totalCount,
  label,
  layoutId,
  onSelect,
}: {
  values: string[]
  selected: string | null
  totalCount: number
  label: string
  layoutId: string
  onSelect: (next: string | null) => void
}) {
  const counts = new Map<string, number>()
  for (const val of values) {
    counts.set(val, (counts.get(val) ?? 0) + 1)
  }
  const uniqueValues = Array.from(counts.keys())
  if (uniqueValues.length === 0) return null

  const items: SegmentedFilterItem[] = [
    { value: null, label: '全部', count: totalCount },
    ...uniqueValues.map((item) => ({
      value: item,
      label: item,
      count: counts.get(item) ?? 0,
    })),
  ]

  return (
    <SegmentedFilter
      items={items}
      value={selected}
      onChange={onSelect}
      layoutId={layoutId}
      ariaLabel={label}
    />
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

const SPINE_PALETTES = [
  'spine-tone-midnight',
  'spine-tone-frost',
  'spine-tone-steel',
  'spine-tone-ocean',
] as const

const SPINE_WIDTHS = [54, 48, 58, 42, 50, 56, 46] as const
const SPINE_HEIGHTS = [264, 250, 240, 234, 246, 256, 230] as const

function BookSpineItem({
  book,
  index,
  mouseX,
  onHover,
}: {
  book: BookItem
  index: number
  mouseX: MotionValue<number>
  onHover: (book: BookItem | null) => void
}) {
  const spineRef = useRef<HTMLDivElement>(null)
  const didDragRef = useRef(false)
  const shouldReduceMotion = useReducedMotion()

  const distance = useTransform(mouseX, (val) => {
    const bounds = spineRef.current?.getBoundingClientRect()
    if (!bounds || !Number.isFinite(val)) return 999
    return val - (bounds.left + bounds.width / 2)
  })

  const scaleRaw = useTransform(distance, [-78, -36, 0, 36, 78], [1, 1.025, 1.2, 1.025, 1])
  const yRaw = useTransform(distance, [-78, -36, 0, 36, 78], [0, -3, -24, -3, 0])

  const scale = useSpring(scaleRaw, { mass: 0.1, stiffness: 280, damping: 18 })
  const y = useSpring(yRaw, { mass: 0.1, stiffness: 280, damping: 18 })

  const toneClass = SPINE_PALETTES[index % SPINE_PALETTES.length]
  const spineWidth = SPINE_WIDTHS[index % SPINE_WIDTHS.length]
  const spineHeight = SPINE_HEIGHTS[index % SPINE_HEIGHTS.length]
  const isReading =
    book.status === '在讀' || book.category.includes('在讀')

  return (
    <Reorder.Item
      value={book}
      className="bookshelf-spine-slot"
      onDragStart={() => {
        didDragRef.current = true
      }}
      onDragEnd={() => {
        window.setTimeout(() => {
          didDragRef.current = false
        }, 90)
      }}
      whileDrag={{ scale: 1.08, zIndex: 20 }}
    >
      <div ref={spineRef} className="bookshelf-spine-anchor">
        <motion.div
          className="bookshelf-spine-motion"
          style={shouldReduceMotion ? undefined : { scale, y }}
        >
          <Link
            className={
              isReading
                ? `bookshelf-spine ${toneClass} is-reading`
                : `bookshelf-spine ${toneClass}`
            }
            to="/interests/reading/$bookId"
            params={{ bookId: book.id }}
            draggable={false}
            onMouseEnter={() => onHover(book)}
            onMouseLeave={() => onHover(null)}
            onFocus={() => onHover(book)}
            onBlur={() => onHover(null)}
            onClick={(event) => {
              if (didDragRef.current) {
                event.preventDefault()
              }
            }}
            style={{ width: `${spineWidth}px`, height: `${spineHeight}px` }}
            aria-label={`${book.title}${book.author ? ` — ${book.author}` : ''}`}
          >
            <span className="bookshelf-spine-crease" aria-hidden="true" />
            <span className="bookshelf-spine-edge" aria-hidden="true" />
            <span className="bookshelf-spine-rule" aria-hidden="true" />
            <span className="bookshelf-spine-main">
              <span className="bookshelf-spine-title">{book.title}</span>
              {book.author && (
                <span className="bookshelf-spine-author">{book.author}</span>
              )}
            </span>
            <span className="bookshelf-spine-colophon" aria-hidden="true">
              {book.status ? book.status.slice(0, 1) : '讀'}
            </span>
          </Link>
        </motion.div>
      </div>
    </Reorder.Item>
  )
}

export function BookshelfSection({ books }: { books: BookItem[] }) {
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null)
  const [orderedBooks, setOrderedBooks] = useState<BookItem[]>(books)
  const [hoveredBook, setHoveredBook] = useState<BookItem | null>(null)
  const mouseX = useMotionValue(Infinity)

  useEffect(() => {
    setOrderedBooks(books)
  }, [books])

  const statuses = orderedBooks
    .map((book) => book.status)
    .filter((status): status is string => Boolean(status))
  const visibleBooks = selectedStatus
    ? orderedBooks.filter((book) => book.status === selectedStatus)
    : orderedBooks

  function handleReorder(nextVisible: BookItem[]) {
    if (!selectedStatus) {
      setOrderedBooks(nextVisible)
      return
    }
    let cursor = 0
    setOrderedBooks((prev) =>
      prev.map((item) =>
        item.status === selectedStatus ? nextVisible[cursor++] : item,
      ),
    )
  }

  const previewBook = hoveredBook ?? visibleBooks[0] ?? null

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
        <MotionConfig reducedMotion="user">
          <StatusFilterBar
            values={statuses}
            selected={selectedStatus}
            totalCount={books.length}
            label="依閱讀狀態篩選書櫃"
            layoutId="bookshelf-status-filter"
            onSelect={setSelectedStatus}
          />
          <div
            className="bookshelf-shelf-stage"
            onMouseMove={(event) => mouseX.set(event.clientX)}
            onMouseLeave={() => {
              mouseX.set(Infinity)
              setHoveredBook(null)
            }}
          >
            <Reorder.Group
              axis="x"
              values={visibleBooks}
              onReorder={handleReorder}
              className={
                hoveredBook
                  ? 'bookshelf-dock-rack has-hover'
                  : 'bookshelf-dock-rack'
              }
              aria-label="書櫃書架（可左右拖曳調整順序，點擊書背閱讀書摘）"
            >
              {visibleBooks.map((book, index) => (
                <BookSpineItem
                  key={book.id}
                  book={book}
                  index={index}
                  mouseX={mouseX}
                  onHover={setHoveredBook}
                />
              ))}
            </Reorder.Group>
            <div className="bookshelf-ledge" aria-hidden="true" />
          </div>

          {previewBook && (
            <div className="bookshelf-preview-bar" aria-live="polite">
              <div className="bookshelf-preview-main">
                <div className="shelf-meta-row">
                  {previewBook.status && (
                    <span className="shelf-badge">{previewBook.status}</span>
                  )}
                  {previewBook.category.map((cat) => (
                    <span
                      key={cat}
                      className={cat === '在讀' ? 'shelf-tag is-reading' : 'shelf-tag'}
                    >
                      {cat}
                    </span>
                  ))}
                </div>
                <strong className="bookshelf-preview-title">
                  {previewBook.title}
                  {previewBook.author ? ` — ${previewBook.author}` : ''}
                </strong>
                {previewBook.note && (
                  <p className="bookshelf-preview-note">{previewBook.note}</p>
                )}
              </div>
              <Link
                className="bookshelf-preview-link"
                to="/interests/reading/$bookId"
                params={{ bookId: previewBook.id }}
              >
                <span>閱讀書摘與完整書評</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          )}
        </MotionConfig>
      )}
    </ZoneShell>
  )
}

export function GameLibrarySection({ games }: { games: GameItem[] }) {
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null)

  const genres = games.flatMap((game) => game.genre)
  const visibleGames = selectedGenre
    ? games.filter((game) => game.genre.includes(selectedGenre))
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
            values={genres}
            selected={selectedGenre}
            totalCount={games.length}
            label="依遊戲類型篩選遊戲庫"
            layoutId="gamelibrary-genre-filter"
            onSelect={setSelectedGenre}
          />
          <div className="game-library-grid">
            {visibleGames.map((game) => (
              <article key={game.id} className="game-card">
                {game.cover && (
                  <img
                    className="game-cover"
                    src={assetUrl(game.cover)}
                    alt={`${game.title} 圖片`}
                    loading="lazy"
                    decoding="async"
                  />
                )}
                <div className="game-card-body">
                  <div className="shelf-meta-row">
                    {game.genre.map((g) => (
                      <span key={g} className="shelf-badge">
                        {g}
                      </span>
                    ))}
                    {game.status && (
                      <span className="shelf-tag">{game.status}</span>
                    )}
                    {game.platform && (
                      <span className="shelf-tag">{game.platform}</span>
                    )}
                  </div>
                  <div className="game-title-row">
                    <h3>
                      <Link
                        className="game-title-link"
                        to="/interests/games/$gameId"
                        params={{ gameId: game.id }}
                      >
                        {game.title}
                      </Link>
                    </h3>
                    <RatingDots rating={game.rating} />
                  </div>
                  {game.note && <p className="shelf-note">{game.note}</p>}
                  <div className="game-card-actions">
                    <Link
                      className="bookshelf-preview-link"
                      to="/interests/games/$gameId"
                      params={{ gameId: game.id }}
                    >
                      <span>查看台詞與心得</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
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
                    src={assetUrl(vtuber.avatar)}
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
