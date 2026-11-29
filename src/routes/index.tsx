import { useRef, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { Disc3 } from 'lucide-react'
import { ArticleCard } from '../components/content/ArticleCard'
import { ProjectCard } from '../components/content/ProjectCard'
import { Button } from '../components/ui/button'
import { articles, assetUrl, experience, projects, site } from '../lib/content'
import type { MusicTrack } from '../lib/content-schema'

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
  const audioRef = useRef<HTMLAudioElement>(null)
  const [status, setStatus] = useState('選一首歌播放')
  const [activeSrc, setActiveSrc] = useState<string | null>(null)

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

  async function play(track: MusicTrack) {
    const audio = audioRef.current
    if (!audio) return
    audio.src = assetUrl(track.src)
    setActiveSrc(track.src)
    setStatus(`正在播放：${track.title} — ${track.artist}`)
    try {
      await audio.play()
    } catch {
      setStatus('無法播放這首歌，請確認音檔路徑與格式。')
    }
  }

  return (
    <div className="home-page">
      <section className="home-hero" aria-labelledby="hero-title">
        <p className="hero-kicker">自我介紹一下，我是</p>
        <h1 id="hero-title" className="hero-name">
          {site.name}
        </h1>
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
            <span aria-hidden="true">⌖</span> {site.location}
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

      {site.music.length > 0 && (
        <section className="home-section" aria-labelledby="music-title">
          <h2 id="music-title">最近喜歡的旋律</h2>
          <div className="music-card">
            <Disc3 size={28} aria-hidden="true" />
            <div className="music-body">
              <audio
                ref={audioRef}
                controls
                preload="none"
                aria-label="音樂播放器"
                onError={() =>
                  setStatus('無法播放這首歌，請確認音檔路徑與格式。')
                }
              />
              <p aria-live="polite">{status}</p>
            </div>
          </div>
          <ul className="track-list">
            {site.music.map((track) => {
              const isActive = activeSrc === track.src
              return (
                <li key={track.src}>
                  <Button
                    type="button"
                    aria-pressed={isActive}
                    className={isActive ? 'is-active' : undefined}
                    onClick={() => void play(track)}
                  >
                    {track.title} <span>— {track.artist}</span>
                  </Button>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <section className="stats-strip" aria-label="網站內容統計">
        <div>
          <strong>{projects.length}</strong>
          <span>項專案</span>
        </div>
        <div>
          <strong>{articles.length}</strong>
          <span>篇文章</span>
        </div>
        <div>
          <strong>{allCompetitions.length}</strong>
          <span>項競賽</span>
        </div>
      </section>

      {allCompetitions.length > 0 && (
        <section className="home-section" aria-labelledby="competitions-title">
          <h2 id="competitions-title">競賽</h2>
          <ul className="competition-list">
            {allCompetitions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )}

      {featured && (
        <section className="home-section" aria-labelledby="featured-title">
          <h2 id="featured-title">正在整理的作品</h2>
          <div className="project-list">
            <ProjectCard project={featured} />
          </div>
          <p className="section-more">
            <Link to="/projects">查看所有專案</Link>
          </p>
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
    </div>
  )
}
