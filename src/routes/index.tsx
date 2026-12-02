import { useEffect, useRef, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { AnimatePresence, motion } from 'motion/react'
import { MusicPlayer } from '../components/content/MusicPlayer'
import { DecodeText } from '../components/ui/DecodeText'
import { BusyFish } from '../components/ui/BusyFish'
import { TiltCard } from '../components/ui/TiltCard'
import { articles, assetUrl, experience, projects, site } from '../lib/content'

const AVATAR_QUOTES = [
  '啵啵啵',
  '好耶 摸摸頭(*´꒳`*)',
  '宅魚辦事 包你滿意owob',
  '宅魚萬事屋開張!',
  'weeeeeeeeee(ﾉ>ω<)ﾉ',
] as const

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: `首頁｜${site.name}` },
      {
        name: 'description',
        content: `${site.name}：${site.tagline}。${site.description}`,
      },
    ],
  }),
  component: HomePage,
})

function HomePage() {
  const [rolled, setRolled] = useState(false)
  const [avatarQuote, setAvatarQuote] = useState<string | null>(null)
  const [quoteTick, setQuoteTick] = useState(0)
  const avatarRef = useRef<HTMLImageElement>(null)
  const quoteTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (quoteTimerRef.current !== null) {
        window.clearTimeout(quoteTimerRef.current)
      }
    }
  }, [])

  function handleAvatarClick() {
    const img = avatarRef.current
    if (img) {
      img.classList.remove('jelly')
      void img.offsetWidth
      img.classList.add('jelly')
    }

    const candidates =
      avatarQuote && AVATAR_QUOTES.length > 1
        ? AVATAR_QUOTES.filter((item) => item !== avatarQuote)
        : AVATAR_QUOTES
    const nextQuote =
      candidates[Math.floor(Math.random() * candidates.length)] ??
      AVATAR_QUOTES[0]

    setAvatarQuote(nextQuote)
    setQuoteTick((tick) => tick + 1)

    if (quoteTimerRef.current !== null) {
      window.clearTimeout(quoteTimerRef.current)
    }
    quoteTimerRef.current = window.setTimeout(() => {
      setAvatarQuote(null)
    }, 2600)
  }

  const featured = projects.find((item) => item.featured) ?? projects[0]
  const latest = articles[0]
  const experienceCompetitions = experience.competitions.flatMap((entry) =>
    entry.details.length > 0
      ? entry.details.map((detail) =>
          typeof detail === 'string'
            ? detail
            : detail.period
              ? `${detail.period} ${detail.text}`
              : detail.text,
        )
      : [entry.title],
  )
  const allCompetitions = [...site.competitions, ...experienceCompetitions]
  const ongoingCompetitions = allCompetitions.filter((item) =>
    item.includes('報名中'),
  )

  const primaryTagline = site.taglineLines[0] ?? ''
  const periodIdx = primaryTagline.indexOf('。')
  const freeFishLine =
    periodIdx >= 0 ? primaryTagline.slice(0, periodIdx + 1) : primaryTagline
  const aliasLine =
    periodIdx >= 0 ? primaryTagline.slice(periodIdx + 1).trim() : ''
  const mottoLine = site.taglineLines[1] ?? ''
  const schoolLine = site.taglineLines[2] ?? ''
  const extraLines = site.taglineLines.slice(3)

  return (
    <div className="home-page">
      <section className="home-hero" aria-labelledby="hero-title">
        <div className="hero-header-row">
          <div className="hero-title-group">
            <p className="hero-kicker">自我介紹一下，我是</p>
            <h1 id="hero-title" className="hero-name">
              <DecodeText text={site.name} />
            </h1>
          </div>

          {site.avatar && (
            <div className="hero-avatar-bubble-wrap">
              <span className="hero-avatar-ring" aria-hidden="true" />
              <span
                className="hero-bubble hero-bubble-tr"
                aria-hidden="true"
              />
              <span
                className="hero-bubble hero-bubble-tr-sm"
                aria-hidden="true"
              />
              <span
                className="hero-bubble hero-bubble-bl"
                aria-hidden="true"
              />
              <button
                type="button"
                className="hero-avatar-btn"
                aria-label={`戳一下 ${site.name} 的頭像`}
                onClick={handleAvatarClick}
              >
                <img
                  ref={avatarRef}
                  className="hero-avatar"
                  src={assetUrl(site.avatar)}
                  alt={site.avatarAlt ?? `${site.name} 的個人頭像`}
                  onAnimationEnd={() => {
                    avatarRef.current?.classList.remove('jelly')
                  }}
                />
              </button>
              <AnimatePresence mode="wait">
                {avatarQuote && (
                  <motion.div
                    key={quoteTick}
                    className="brand-speech-bubble hero-speech-bubble"
                    role="status"
                    aria-live="polite"
                    initial={{ opacity: 0, y: 6, scale: 0.86 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.9 }}
                    transition={{
                      type: 'spring',
                      stiffness: 420,
                      damping: 22,
                      mass: 0.7,
                    }}
                  >
                    {avatarQuote}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        <div className="hero-bio-block">
          {freeFishLine && (
            <div className="fx-mesh hero-mesh-subtitle">{freeFishLine}</div>
          )}
          {aliasLine && <p className="hero-alias-line">{aliasLine}</p>}

          {(schoolLine || site.location) && (
            <div className="hero-school-block">
              {schoolLine && <p className="hero-school-line">{schoolLine}</p>}
              {site.location && (
                <p className="location">
                  <svg
                    className="location-icon"
                    viewBox="0 0 24 24"
                    width="15"
                    height="15"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M12 2C7.58 2 4 5.58 4 10c0 5.25 7.12 11.44 7.42 11.7a.88.88 0 0 0 1.16 0C12.88 21.44 20 15.25 20 10c0-4.42-3.58-8-8-8Zm0 11.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4Z"
                    />
                  </svg>
                  <span>{site.location}</span>
                </p>
              )}
            </div>
          )}

          {mottoLine && <p className="hero-motto">{mottoLine}</p>}
          {extraLines.map((line) => (
            <p key={line} className="hero-extra-line">
              {line}
            </p>
          ))}
          {site.description && site.description !== site.tagline && (
            <p className="hero-extra-line">{site.description}</p>
          )}
        </div>
      </section>

      {site.introduction[0] && (
        <section className="home-section" aria-labelledby="intro-title">
          <h2 id="intro-title">一點關於我</h2>
          <p>{site.introduction[0]}</p>
          <p>
            <Link to="/about">更多關於我</Link>
          </p>
        </section>
      )}

      <section className="stats-strip" aria-label="網站內容統計">
        <TiltCard className="stats-card">
          <strong>{projects.length}</strong>
          <span>項專案</span>
        </TiltCard>
        <TiltCard className="stats-card">
          <strong>{articles.length}</strong>
          <span>篇文章</span>
        </TiltCard>
        <TiltCard className="stats-card">
          <strong>{allCompetitions.length}</strong>
          <span>項競賽</span>
        </TiltCard>
      </section>

      <MusicPlayer tracks={site.music} intro={site.musicIntro} />

      <div className="home-lower-grid">
        {(latest || featured) && (
          <section
            className="home-section home-feed-section"
            aria-labelledby="feed-title"
          >
            <h2 id="feed-title" className="home-feed-heading busy-heading">
              <span>最新文章、最新專案</span>
              <span
                className="busy-loader-track"
                data-rolled={rolled ? 'true' : 'false'}
              >
                <motion.button
                  type="button"
                  layout
                  className="busy-loader-trigger"
                  aria-label={rolled ? '讓小魚游回左邊' : '讓小魚游到右邊'}
                  aria-pressed={rolled}
                  transition={{ type: 'spring', stiffness: 150, damping: 18 }}
                  onClick={() => setRolled((prev) => !prev)}
                >
                  <BusyFish facing={rolled ? 'left' : 'right'} size={34} />
                </motion.button>
              </span>
            </h2>
            <div className="home-feed-list">
              {latest && (
                <article className="home-feed-item">
                  <span className="home-feed-label">最新文章</span>
                  <Link
                    className="home-feed-title"
                    to="/articles/$slug"
                    params={{ slug: latest.slug }}
                  >
                    {latest.title}
                  </Link>
                  <time className="home-feed-date" dateTime={latest.date}>
                    {latest.date}
                  </time>
                </article>
              )}
              {featured && (
                <article className="home-feed-item">
                  <span className="home-feed-label">最新專案</span>
                  <Link className="home-feed-title" to="/projects">
                    {featured.title}
                  </Link>
                  {featured.date && (
                    <time className="home-feed-date" dateTime={featured.date}>
                      {featured.date}
                    </time>
                  )}
                </article>
              )}
            </div>
            <div className="home-feed-actions">
              <Link to="/articles">閱讀所有文章</Link>
              <Link to="/projects">查看所有專案</Link>
            </div>
          </section>
        )}

        {ongoingCompetitions.length > 0 && (
          <section
            className="home-section home-competitions-section"
            aria-labelledby="busy-title"
          >
            <h2 id="busy-title" className="home-feed-heading">
              競賽
            </h2>
            <ul className="competition-list">
              {ongoingCompetitions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  )
}
