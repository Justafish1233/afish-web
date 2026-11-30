import { type CSSProperties } from 'react'
import { Collapsible } from '@base-ui/react/collapsible'
import { ArrowUpRight, ChevronDown, Disc3, ListMusic } from 'lucide-react'
import { getSpotifyEmbedInfo, SPOTIFY_PLAYLIST_URL } from '../../lib/music'
import { useMusicPlayer } from '../../lib/music-context'
import type { MusicTrack } from '../../lib/content-schema'
import { Button } from '../ui/button'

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
    audioStatus,
    selectTrack,
    togglePlay,
    registerSpotifySlot,
  } = useMusicPlayer()

  const tracks = contextTracks.length > 0 ? contextTracks : (propTracks ?? [])
  const currentTrack = activeTrack ?? tracks[0]

  if (tracks.length === 0 || !currentTrack) return null

  const spotifyEmbed = getSpotifyEmbedInfo(currentTrack.src)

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
          {spotifyEmbed && (
            <a
              className="music-external-link"
              href={currentTrack.src}
              target="_blank"
              rel="noreferrer"
              aria-label={`在 Spotify 開啟 ${currentTrack.title}`}
            >
              Spotify <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
        </div>

        {currentTrack.note && (
          <p className="music-track-note">{currentTrack.note}</p>
        )}

        {spotifyEmbed ? (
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
