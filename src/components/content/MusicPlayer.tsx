import { useEffect, useState, type CSSProperties } from 'react'
import { Collapsible } from '@base-ui/react/collapsible'
import {
  ArrowUpRight,
  ChevronDown,
  Disc3,
  ListMusic,
  PlusCircle,
} from 'lucide-react'
import {
  formatSeconds,
  getSpotifyEmbedInfo,
  getYouTubeEmbedInfo,
  SPOTIFY_PLAYLIST_URL,
  YOUTUBE_MUSIC_PLAYLIST_URL,
} from '../../lib/music'
import { useMusicPlayer } from '../../lib/music-context'
import type { MusicTrack } from '../../lib/content-schema'
import { Button } from '../ui/button'
import { PlayPauseMorph } from '../ui/PlayPauseMorph'

const DEFAULT_CARD_BG = '#1e2838'

export function MusicPlayer({
  tracks: propTracks,
  intro,
}: {
  tracks?: MusicTrack[]
  intro?: string
}) {
  const {
    tracks: contextTracks,
    activeIndex,
    activeTrack,
    playing,
    positionSec,
    durationSec,
    audioStatus,
    selectTrack,
    togglePlay,
    seek,
    registerSpotifySlot,
  } = useMusicPlayer()

  const tracks = contextTracks.length > 0 ? contextTracks : (propTracks ?? [])
  const currentTrack = activeTrack ?? tracks[0]

  const ytEmbed = currentTrack ? getYouTubeEmbedInfo(currentTrack.src) : null
  const customColor = currentTrack?.color
  const [cardBg, setCardBg] = useState(customColor ?? DEFAULT_CARD_BG)
  const thumbnailUrl = ytEmbed?.thumbnailUrl

  useEffect(() => {
    if (customColor) {
      setCardBg(customColor)
      return
    }
    if (!thumbnailUrl) {
      setCardBg(DEFAULT_CARD_BG)
      return
    }
    let cancelled = false
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (cancelled) return
      try {
        const canvas = document.createElement('canvas')
        canvas.width = 24
        canvas.height = 24
        const ctx = canvas.getContext('2d')
        if (!ctx) return
        // Crop center region to avoid top/bottom letterbox bars on YouTube thumbnails
        const sx = img.width * 0.18
        const sy = img.height * 0.16
        const sw = img.width * 0.64
        const sh = img.height * 0.68
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, 24, 24)
        const { data } = ctx.getImageData(0, 0, 24, 24)
        let rSum = 0
        let gSum = 0
        let bSum = 0
        let weightSum = 0
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          const max = Math.max(r, g, b)
          const min = Math.min(r, g, b)
          const chroma = max - min
          const satWeight = chroma * chroma + 8
          rSum += r * satWeight
          gSum += g * satWeight
          bSum += b * satWeight
          weightSum += satWeight
        }
        if (weightSum === 0) return

        // Convert averaged RGB -> HSL to boost saturation cleanly while keeping white text legible
        const rNorm = rSum / weightSum / 255
        const gNorm = gSum / weightSum / 255
        const bNorm = bSum / weightSum / 255
        const max = Math.max(rNorm, gNorm, bNorm)
        const min = Math.min(rNorm, gNorm, bNorm)
        const d = max - min
        let h = 0
        if (d > 0) {
          if (max === rNorm) h = ((gNorm - bNorm) / d + (gNorm < bNorm ? 6 : 0)) / 6
          else if (max === gNorm) h = ((bNorm - rNorm) / d + 2) / 6
          else h = ((rNorm - gNorm) / d + 4) / 6
        }
        const origL = (max + min) / 2
        const origS = d === 0 ? 0 : d / (1 - Math.abs(2 * origL - 1))

        const boostedS =
          origS > 0.08 ? Math.min(0.88, Math.max(origS * 1.45, 0.62)) : 0.28
        const richL = Math.min(0.4, Math.max(origL * 0.72, 0.28))

        const huePct = Math.round(h * 360)
        const satPct = Math.round(boostedS * 100)
        const lightPct = Math.round(richL * 100)
        setCardBg(`hsl(${huePct} ${satPct}% ${lightPct}%)`)
      } catch {
        setCardBg(DEFAULT_CARD_BG)
      }
    }
    img.onerror = () => {
      if (!cancelled) setCardBg(DEFAULT_CARD_BG)
    }
    img.src = thumbnailUrl
    return () => {
      cancelled = true
    }
  }, [customColor, thumbnailUrl])

  if (tracks.length === 0 || !currentTrack) return null

  const spotifyEmbed = ytEmbed ? null : getSpotifyEmbedInfo(currentTrack.src)
  const isEmbed = Boolean(ytEmbed || spotifyEmbed)
  const playlistUrl = ytEmbed ? YOUTUBE_MUSIC_PLAYLIST_URL : SPOTIFY_PLAYLIST_URL
  const playlistLabel = ytEmbed
    ? '在 YouTube Music 查看完整歌單（afish-web）'
    : '在 Spotify 查看完整歌單（afish-web歌單）'

  const progressPct =
    durationSec > 0
      ? Math.min(100, Math.max(0, (positionSec / durationSec) * 100))
      : 0
  const remainingSec = Math.max(0, durationSec - positionSec)

  return (
    <section className="home-section home-music-section" aria-label="音樂播放清單">
      {intro && <h3 className="music-intro">{intro}</h3>}
      <div className="music-card">
        <div className="music-header">
          <Disc3
            size={22}
            className={playing ? 'music-disc is-spinning' : 'music-disc'}
            aria-hidden="true"
          />
          <div className="music-now-playing" aria-live="polite">
            <strong>{currentTrack.title}</strong>
            <span>{currentTrack.artist}</span>
            {currentTrack.duration && (
              <span className="music-duration">{currentTrack.duration}</span>
            )}
          </div>
          {isEmbed && (
            <a
              className="music-external-link"
              href={currentTrack.src}
              target="_blank"
              rel="noreferrer"
              aria-label={
                ytEmbed
                  ? `在 YouTube Music 開啟 ${currentTrack.title}`
                  : `在 Spotify 開啟 ${currentTrack.title}`
              }
            >
              {ytEmbed ? 'YT Music' : 'Spotify'}{' '}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
        </div>

        {currentTrack.note && (
          <p className="music-track-note">{currentTrack.note}</p>
        )}

        {ytEmbed && audioStatus.includes('無法') && (
          <p className="music-track-note">{audioStatus}</p>
        )}

        {ytEmbed ? (
          <div
            className="yt-embed-card"
            style={{ backgroundColor: cardBg }}
          >
            {ytEmbed.thumbnailUrl ? (
              <img
                className="yt-embed-cover"
                src={ytEmbed.thumbnailUrl}
                alt={`${currentTrack.title} 封面`}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div
                className="yt-embed-cover yt-spotify-cover-fallback"
                aria-hidden="true"
              >
                <Disc3
                  size={28}
                  className={playing ? 'music-disc is-spinning' : 'music-disc'}
                />
              </div>
            )}

            <div className="yt-embed-body">
              <div className="yt-embed-info">
                <strong className="yt-embed-title">{currentTrack.title}</strong>
                <span className="yt-embed-artist">{currentTrack.artist}</span>
                <a
                  className="yt-embed-save-link"
                  href={playlistUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <PlusCircle size={15} aria-hidden="true" />
                  <span>在 YouTube Music 上收藏</span>
                </a>
              </div>

              <div className="yt-embed-controls-row">
                <div className="yt-spotify-slider-wrap">
                  <input
                    type="range"
                    className="yt-spotify-slider"
                    aria-label="播放進度"
                    min={0}
                    max={Math.max(1, Math.round(durationSec))}
                    value={Math.min(
                      Math.round(durationSec),
                      Math.round(positionSec),
                    )}
                    onChange={(event) => seek(Number(event.target.value))}
                    style={
                      { '--progress-pct': `${progressPct}%` } as CSSProperties
                    }
                  />
                </div>
                <span className="yt-embed-remaining">
                  -{formatSeconds(remainingSec)}
                </span>
                <PlayPauseMorph
                  isPlaying={playing}
                  onPlayingChange={() => togglePlay()}
                  className="yt-spotify-play-btn"
                  ariaLabel={
                    playing
                      ? `暫停 ${currentTrack.title}`
                      : `播放 ${currentTrack.title}`
                  }
                />
              </div>
            </div>
          </div>
        ) : spotifyEmbed ? (
          <div
            ref={registerSpotifySlot}
            className={
              spotifyEmbed.isCollection
                ? 'spotify-embed-slot is-collection'
                : 'spotify-embed-slot'
            }
          />
        ) : (
          <div className="music-body">
            <Button type="button" onClick={togglePlay}>
              {playing ? '暫停播放' : '播放音樂'}
            </Button>
            <p>{audioStatus}</p>
          </div>
        )}

        <Collapsible.Root className="playlist-bar">
          <Collapsible.Trigger className="playlist-trigger">
            <span className="playlist-trigger-label">
              <ListMusic size={16} aria-hidden="true" />
              <span>展開歌單（{tracks.length} 首）</span>
            </span>
            <ChevronDown
              size={16}
              className="playlist-chevron"
              aria-hidden="true"
            />
          </Collapsible.Trigger>
          <Collapsible.Panel className="playlist-panel">
            <div className="playlist-blind">
              <ol className="track-list">
                {tracks.map((track, index) => {
                  const isActive = index === activeIndex
                  return (
                    <li
                      key={track.src}
                      className="blind-slat-item"
                      style={{ '--slat-delay': `${index * 45}ms` } as CSSProperties}
                    >
                      <Button
                        type="button"
                        aria-pressed={isActive}
                        className={
                          isActive ? 'track-choice is-active' : 'track-choice'
                        }
                        onClick={() => selectTrack(index)}
                      >
                        <span className="track-index">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="track-meta">
                          <span className="track-name">{track.title}</span>
                          <span className="track-artist">{track.artist}</span>
                          {track.note && (
                            <span className="track-note">{track.note}</span>
                          )}
                        </span>
                        {track.duration && (
                          <span className="track-duration">{track.duration}</span>
                        )}
                      </Button>
                    </li>
                  )
                })}
              </ol>
              <p className="playlist-footer">
                <a href={playlistUrl} target="_blank" rel="noreferrer">
                  {playlistLabel}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </p>
              <div className="blind-hem" aria-hidden="true">
                <span className="blind-hem-handle" />
              </div>
            </div>
          </Collapsible.Panel>
        </Collapsible.Root>
      </div>
    </section>
  )
}
