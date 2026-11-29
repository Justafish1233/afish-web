import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Music2, SkipBack, SkipForward } from 'lucide-react'
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react'
import { assetUrl } from '../../lib/content'
import { getSpotifyEmbedInfo } from '../../lib/music'
import type { MusicTrack } from '../../lib/content-schema'
import { PlayPauseMorph } from '../ui/PlayPauseMorph'

function parseDurationSeconds(duration?: string): number {
  if (!duration) return 180
  const parts = duration.split(':').map(Number)
  if (parts.some((part) => Number.isNaN(part))) return 180
  if (parts.length === 2) return Math.max(1, parts[0] * 60 + parts[1])
  if (parts.length === 3) {
    return Math.max(1, parts[0] * 3600 + parts[1] * 60 + parts[2])
  }
  return 180
}

export function SidebarPlayerToggle({
  open,
  playing,
  onToggle,
}: {
  open: boolean
  playing: boolean
  onToggle: () => void
}) {
  const shouldReduceMotion = useReducedMotion()
  const spring = shouldReduceMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 380, damping: 32, mass: 0.7 }

  return (
    <motion.button
      type="button"
      className={
        open
          ? 'social-icon-btn social-note-btn is-open'
          : 'social-icon-btn social-note-btn'
      }
      data-playing={playing ? 'true' : 'false'}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.97 }}
      transition={spring}
      aria-expanded={open}
      aria-controls="sidebar-mini-panel"
      aria-label={open ? '收合簡易播放器' : '展開簡易播放器'}
      title={open ? '收合簡易播放器' : '展開簡易播放器'}
      onClick={onToggle}
    >
      <motion.span
        className="social-note-glyph"
        animate={
          shouldReduceMotion
            ? undefined
            : open
              ? { scale: 1.08, rotate: -10 }
              : { scale: 1, rotate: 0 }
        }
        transition={spring}
        aria-hidden="true"
      >
        <Music2 size={17} />
      </motion.span>
    </motion.button>
  )
}

export function SidebarPlayer({
  tracks,
  open,
  playing,
  onPlayingChange,
}: {
  tracks: MusicTrack[]
  open: boolean
  playing: boolean
  onPlayingChange: (playing: boolean) => void
}) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [index, setIndex] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [audioDuration, setAudioDuration] = useState<number | null>(null)

  const activeTrack = tracks[index] ?? tracks[0]
  const isSpotify = activeTrack
    ? Boolean(getSpotifyEmbedInfo(activeTrack.src))
    : false
  const totalSeconds =
    audioDuration && Number.isFinite(audioDuration) && audioDuration > 0
      ? audioDuration
      : parseDurationSeconds(activeTrack?.duration)

  useEffect(() => {
    if (!playing || !isSpotify || tracks.length === 0) return

    const timer = window.setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 0.5
        if (next >= totalSeconds) {
          setIndex((current) => (current + 1) % tracks.length)
          return 0
        }
        return next
      })
    }, 500)

    return () => window.clearInterval(timer)
  }, [playing, isSpotify, totalSeconds, tracks.length])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || isSpotify || !activeTrack) return

    if (playing) {
      void audio.play().catch(() => {
        onPlayingChange(false)
      })
    } else {
      audio.pause()
    }
  }, [playing, isSpotify, activeTrack, onPlayingChange])

  if (tracks.length === 0 || !activeTrack) return null

  function selectStep(delta: number) {
    setIndex((current) => (current + delta + tracks.length) % tracks.length)
    setCurrentTime(0)
    setAudioDuration(null)
  }

  function handleSeek(nextSeconds: number) {
    setCurrentTime(nextSeconds)
    if (!isSpotify && audioRef.current) {
      audioRef.current.currentTime = nextSeconds
    }
  }

  const progressPct =
    totalSeconds > 0
      ? Math.min(100, Math.max(0, (currentTime / totalSeconds) * 100))
      : 0

  return (
    <MotionConfig reducedMotion="user">
      <section className="sidebar-mini-root" aria-label="側邊欄簡易音樂播放器">
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id="sidebar-mini-panel"
              className="sidebar-mini-clip"
              initial={{ width: 36, opacity: 0 }}
              animate={{ width: '13.5rem', opacity: 1 }}
              exit={{ width: 36, opacity: 0 }}
              transition={{
                duration: 0.48,
                ease: [0.34, 1.56, 0.64, 1],
              }}
            >
              <div className="sidebar-mini-card">
                <p
                  className="sidebar-mini-title"
                  title={`${activeTrack.title} - ${activeTrack.artist}`}
                >
                  {activeTrack.title} - {activeTrack.artist}
                </p>

                <div className="sidebar-mini-controls">
                  <motion.button
                    type="button"
                    className="sidebar-mini-btn"
                    aria-label="上一首"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => selectStep(-1)}
                  >
                    <SkipBack size={15} fill="currentColor" aria-hidden="true" />
                  </motion.button>
                  <PlayPauseMorph
                    isPlaying={playing}
                    onPlayingChange={onPlayingChange}
                  />
                  <motion.button
                    type="button"
                    className="sidebar-mini-btn"
                    aria-label="下一首"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => selectStep(1)}
                  >
                    <SkipForward
                      size={15}
                      fill="currentColor"
                      aria-hidden="true"
                    />
                  </motion.button>
                </div>

                <input
                  type="range"
                  className="sidebar-mini-progress"
                  aria-label="播放進度"
                  min={0}
                  max={totalSeconds}
                  step={0.5}
                  value={Math.min(currentTime, totalSeconds)}
                  style={{ '--progress': `${progressPct}%` } as CSSProperties}
                  onChange={(event) => handleSeek(Number(event.target.value))}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!isSpotify && (
          <audio
            ref={audioRef}
            src={assetUrl(activeTrack.src)}
            preload="metadata"
            onLoadedMetadata={(event) => {
              const value = event.currentTarget.duration
              if (Number.isFinite(value) && value > 0) {
                setAudioDuration(value)
              }
            }}
            onTimeUpdate={(event) => {
              setCurrentTime(event.currentTarget.currentTime)
            }}
            onEnded={() => selectStep(1)}
          />
        )}
      </section>
    </MotionConfig>
  )
}
