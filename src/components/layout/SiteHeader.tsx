import { useEffect, useRef, useState } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { Link } from '@tanstack/react-router'
import { Menu, X } from 'lucide-react'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { assetUrl, site } from '../../lib/content'
import { useMusicPlayer } from '../../lib/music-context'
import { SidebarPlayer, SidebarPlayerToggle } from './SidebarPlayer'
import { SidebarSocials } from './SidebarSocials'
import { SidebarWave } from './SidebarWave'
import { SiteNav } from './SiteNav'

const AVATAR_QUOTES = [
  '啵啵啵',
  '好耶 摸摸頭(*´꒳`*)',
  '宅魚辦事 包你滿意owob',
  '宅魚萬事屋開張!',
  'weeeeeeeeee(ﾉ>ω<)ﾉ',
] as const

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [playerOpen, setPlayerOpen] = useState(false)
  const [avatarQuote, setAvatarQuote] = useState<string | null>(null)
  const [quoteTick, setQuoteTick] = useState(0)
  const surfaceRef = useRef<HTMLDivElement>(null)
  const avatarRef = useRef<HTMLImageElement>(null)
  const quoteTimerRef = useRef<number | null>(null)
  const { playing, positionSec, activeTrack, analyserNode } = useMusicPlayer()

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

  return (
    <MotionConfig reducedMotion="user">
      <header
        className={playing ? 'site-header is-playing-wave' : 'site-header'}
      >
        <div
          ref={surfaceRef}
          className="site-header-surface"
          aria-hidden="true"
        />
        <div className="site-header-inner">
          <div className="brand">
            {site.avatar && (
              <div className="brand-avatar-wrap">
                <button
                  type="button"
                  className="brand-avatar-btn"
                  aria-label={`戳一下 ${site.name} 的頭像`}
                  onClick={handleAvatarClick}
                >
                  <img
                    ref={avatarRef}
                    className="brand-avatar"
                    src={assetUrl(site.avatar)}
                    alt=""
                    aria-hidden="true"
                    onAnimationEnd={() => {
                      avatarRef.current?.classList.remove('jelly')
                    }}
                  />
                </button>
                <AnimatePresence mode="wait">
                  {avatarQuote && (
                    <motion.div
                      key={quoteTick}
                      className="brand-speech-bubble"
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
            <Link
              className="brand-name"
              to="/"
              aria-label={`${site.name}，回到首頁`}
            >
              {site.name}
            </Link>
          </div>

          <nav className="desktop-nav" aria-label="主要導覽">
            <SiteNav />
          </nav>

          <div className="desktop-dock">
            <div className="desktop-player">
              <SidebarPlayer open={playerOpen} />
            </div>

            <div className="desktop-socials">
              <SidebarSocials
                items={site.socials}
                trailingItem={
                  site.music.length > 0 ? (
                    <SidebarPlayerToggle
                      open={playerOpen}
                      playing={playing}
                      onToggle={() => setPlayerOpen((prev) => !prev)}
                    />
                  ) : undefined
                }
              />
            </div>
          </div>

          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger
              className="mobile-menu-trigger"
              aria-label="開啟導覽選單"
            >
              <Menu aria-hidden="true" size={16} />
              <span>選單</span>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Backdrop className="menu-backdrop" />
              <Dialog.Popup className="mobile-menu-panel">
                <div className="mobile-menu-heading">
                  <Dialog.Title>網站導覽</Dialog.Title>
                  <Dialog.Close
                    className="icon-button"
                    aria-label="關閉導覽選單"
                  >
                    <X aria-hidden="true" size={18} />
                  </Dialog.Close>
                </div>
                <Dialog.Description className="sr-only">
                  選擇要前往的網站頁面。
                </Dialog.Description>
                <nav aria-label="行動版主要導覽">
                  <SiteNav onNavigate={() => setOpen(false)} />
                </nav>
                <div className="mobile-socials">
                  <SidebarSocials items={site.socials} />
                </div>
              </Dialog.Popup>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
        <SidebarWave
          playing={playing}
          positionSec={positionSec}
          bpm={activeTrack?.bpm}
          trackKey={activeTrack?.src}
          analyserNode={analyserNode}
          surfaceRef={surfaceRef}
        />
      </header>
    </MotionConfig>
  )
}
