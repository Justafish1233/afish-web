import { useRef, useState, type CSSProperties } from 'react'
import { Collapsible } from '@base-ui/react/collapsible'
import { ArrowUpRight, ChevronDown, Disc3, ListMusic } from 'lucide-react'
import { assetUrl } from '../../lib/content'
import type { MusicTrack } from '../../lib/content-schema'
import { Button } from '../ui/button'

const SPOTIFY_PLAYLIST_URL =
  'https://open.spotify.com/playlist/2a7Wq1lKxJjsEsTnyt0Y9o'

function getSpotifyEmbedInfo(src: string): {
  url: string
  isCollection: boolean
} | null {
  const match =
    /^https?:\/\/open\.spotify\.com\/(track|album|playlist)\/([A-Za-z0-9]+)/i.exec(
      src,
    )
  if (!match) return null
  const kind = match[1].toLowerCase()
  return {
    url: `https://open.spotify.com/embed/${kind}/${match[2]}?utm_source=generator&theme=0`,
    isCollection: kind === 'playlist' || kind === 'album',
  }
}

export function MusicPlayer({
  tracks,
  intro,
}: {
  tracks: MusicTrack[]
  intro?: string
}) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [selectedSrc, setSelectedSrc] = useState<string>(tracks[0]?.src ?? '')
  const [audioStatus, setAudioStatus] = useState<string>('選一首歌播放')

  if (tracks.length === 0) return null

  const activeTrack =
    tracks.find((track) => track.src === selectedSrc) ?? tracks[0]
  const spotifyEmbed = getSpotifyEmbedInfo(activeTrack.src)

  async function selectTrack(track: MusicTrack) {
    setSelectedSrc(track.src)
    if (getSpotifyEmbedInfo(track.src)) {
      return
    }
    const audio = audioRef.current
    if (!audio) return
    audio.src = assetUrl(track.src)
    setAudioStatus(`正在播放：${track.title} — ${track.artist}`)
    try {
      await audio.play()
    } catch {
      setAudioStatus('無法播放這首歌，請確認音檔路徑與格式。')
    }
  }

  return (
    <section className="home-section" aria-label="音樂播放清單">
      {intro && <p className="music-intro">{intro}</p>}
      <div className="music-card">
        <div className="music-header">
          <Disc3 size={22} className="music-disc" aria-hidden="true" />
          <div className="music-now-playing" aria-live="polite">
            <strong>{activeTrack.title}</strong>
            <span>{activeTrack.artist}</span>
            {activeTrack.duration && (
              <span className="music-duration">{activeTrack.duration}</span>
            )}
          </div>
          {spotifyEmbed && (
            <a
              className="music-external-link"
              href={activeTrack.src}
              target="_blank"
              rel="noreferrer"
              aria-label={`在 Spotify 開啟 ${activeTrack.title}`}
            >
              Spotify <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
        </div>

        {activeTrack.note && (
          <p className="music-track-note">{activeTrack.note}</p>
        )}

        {spotifyEmbed ? (
          <iframe
            key={spotifyEmbed.url}
            className="spotify-embed"
            title={`${activeTrack.title} — ${activeTrack.artist} Spotify 播放器`}
            src={spotifyEmbed.url}
            height={spotifyEmbed.isCollection ? 352 : 152}
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        ) : (
          <div className="music-body">
            <audio
              ref={audioRef}
              controls
              preload="none"
              aria-label="音樂播放器"
              onError={() =>
                setAudioStatus('無法播放這首歌，請確認音檔路徑與格式。')
              }
            />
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
                  const isActive = activeTrack.src === track.src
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
                        onClick={() => void selectTrack(track)}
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
                <a href={SPOTIFY_PLAYLIST_URL} target="_blank" rel="noreferrer">
                  在 Spotify 查看完整歌單（afish-web歌單）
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
