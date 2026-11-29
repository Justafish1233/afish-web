import { type CSSProperties } from 'react'
import { Music2, SkipBack, SkipForward } from 'lucide-react'
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react'
import { useMusicPlayer } from '../../lib/music-context'
import { PlayPauseMorph } from '../ui/PlayPauseMorph'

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
        <Music2 size={18} strokeWidth={2.35} />
      </motion.span>
    </motion.button>
  )
}

export function SidebarPlayer({ open }: { open: boolean }) {
  const {
    tracks,
    activeTrack,
    playing,
    positionSec,
    durationSec,
    stepTrack,
    togglePlay,
    seek,
  } = useMusicPlayer()

  if (tracks.length === 0 || !activeTrack) return null

  const progressPct =
    durationSec > 0
      ? Math.min(100, Math.max(0, (positionSec / durationSec) * 100))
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
                    onClick={() => stepTrack(-1)}
                  >
                    <SkipBack size={15} fill="currentColor" aria-hidden="true" />
                  </motion.button>
                  <PlayPauseMorph
                    isPlaying={playing}
                    onPlayingChange={() => togglePlay()}
                  />
                  <motion.button
                    type="button"
                    className="sidebar-mini-btn"
                    aria-label="下一首"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => stepTrack(1)}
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
                  max={durationSec}
                  step={0.5}
                  value={Math.min(positionSec, durationSec)}
                  style={{ '--progress': `${progressPct}%` } as CSSProperties}
                  onChange={(event) => seek(Number(event.target.value))}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </MotionConfig>
  )
}
