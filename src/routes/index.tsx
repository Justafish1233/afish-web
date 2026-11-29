import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { motion } from 'motion/react'
import { ArticleCard } from '../components/content/ArticleCard'
import { MusicPlayer } from '../components/content/MusicPlayer'
import { ProjectCard } from '../components/content/ProjectCard'
import { DecodeText } from '../components/ui/DecodeText'
import { LoaderMorphing } from '../components/ui/LoaderMorphing'
import { TiltCard } from '../components/ui/TiltCard'
import { articles, assetUrl, experience, projects, site } from '../lib/content'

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

  return (
    <div className="home-page">
      <section className="home-hero" aria-labelledby="hero-title">
        <p className="hero-kicker">自我介紹一下，我是</p>
        <div className="hero-title-row">
          <h1 id="hero-title" className="hero-name">
            <DecodeText text={site.name} />
          </h1>
          {site.avatar && (
            <img
              className="hero-avatar"
              src={assetUrl(site.avatar)}
              alt={site.avatarAlt ?? `${site.name} 的個人頭像`}
            />
          )}
        </div>
        <p className="lead">
          {site.taglineLines.map((line, index) => (
            <span key={line}>
              {index > 0 && <br />}
              {line}
            </span>
          ))}
          {site.description && site.description !== site.tagline && (
            <>
              <br />
              {site.description}
            </>
          )}
        </p>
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

      {ongoingCompetitions.length > 0 && (
        <section className="home-section" aria-labelledby="busy-title">
          <h2 id="busy-title" className="busy-heading">
            <span>最近在忙...</span>
            <span
              className="busy-loader-track"
              data-rolled={rolled ? 'true' : 'false'}
            >
              <motion.button
                type="button"
                layout
                className="busy-loader-trigger"
                aria-label={rolled ? '讓圓點滾回原位' : '讓圓點滾到右邊'}
                aria-pressed={rolled}
                transition={{ type: 'spring', stiffness: 160, damping: 20 }}
                onClick={() => setRolled((prev) => !prev)}
              >
                <motion.span
                  className="busy-loader-spin"
                  animate={{ rotate: rolled ? 720 : 0 }}
                  transition={{ duration: 0.85, ease: 'easeInOut' }}
                >
                  <LoaderMorphing
                    size={14}
                    color="var(--accent)"
                    aria-hidden="true"
                  />
                </motion.span>
              </motion.button>
            </span>
          </h2>
          <h2 className="home-subtitle">競賽</h2>
          <ul className="competition-list">
            {ongoingCompetitions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )}

      {latest && (
        <section className="home-section" aria-labelledby="latest-title">
          <h2 id="latest-title">最新文章</h2>
          <div className="article-list">
            <ArticleCard article={latest} />
          </div>
          <p className="section-more">
            <Link to="/articles">閱讀所有文章</Link>
          </p>
        </section>
      )}

      {featured && (
        <section className="home-section" aria-labelledby="featured-title">
          <h2 id="featured-title">爆肝製作中</h2>
          <div className="project-list">
            <ProjectCard project={featured} />
          </div>
          <p className="section-more">
            <Link to="/projects">查看所有專案</Link>
          </p>
        </section>
      )}
    </div>
  )
}
