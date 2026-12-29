import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AlertCircle, Check, Link as LinkIcon } from 'lucide-react'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import type { SocialItem } from '../../lib/content-schema'

function SocialIcon({ platform }: { platform: SocialItem['platform'] }) {
  switch (platform) {
    case 'discord':
      return (
        <svg
          viewBox="0 0 24 24"
          width="17"
          height="17"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M20.32 4.37a19.8 19.8 0 0 0-4.93-1.51.07.07 0 0 0-.08.04c-.21.37-.45.86-.61 1.24a18.27 18.27 0 0 0-5.4 0c-.16-.38-.4-.87-.61-1.24a.08.08 0 0 0-.08-.04c-1.7.29-3.36.8-4.93 1.51a.07.07 0 0 0-.03.03C.53 9.04-.32 13.58.1 18.06a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 6 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.3 1.23-2a.08.08 0 0 0-.04-.11 13.1 13.1 0 0 1-1.87-.89.08.08 0 0 1-.01-.13c.13-.09.25-.19.37-.29a.07.07 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.06 0a.07.07 0 0 1 .08.01c.12.1.24.2.37.29a.08.08 0 0 1-.01.13c-.6.35-1.22.65-1.87.89a.08.08 0 0 0-.04.11c.36.7.77 1.37 1.23 2a.08.08 0 0 0 .08.03 19.83 19.83 0 0 0 6-3.03.08.08 0 0 0 .03-.06c.5-5.18-.84-9.68-3.55-13.66a.06.06 0 0 0-.03-.03ZM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.96 2.42-2.16 2.42Zm7.97 0c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42Z" />
        </svg>
      )
    case 'github':
      return (
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 2C6.48 2 2 6.59 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.57 2.34 1.12 2.91.85.09-.66.35-1.12.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.38 9.38 0 0 1 12 6.96c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.81 0 .27.18.59.69.49A10.26 10.26 0 0 0 22 12.25C22 6.59 17.52 2 12 2Z" />
        </svg>
      )
    case 'twitter':
    case 'x':
      return (
        <svg
          viewBox="0 0 24 24"
          width="17"
          height="17"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M18.24 2.25h3.31l-7.23 8.26L22.82 21.75h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
        </svg>
      )
    default:
      return <LinkIcon size={17} aria-hidden="true" />
  }
}

type CopyToastState = {
  id: number
  type: 'success' | 'error'
  message: string
  visible: boolean
}

export function SidebarSocials({
  items,
  trailingItem,
}: {
  items: SocialItem[]
  trailingItem?: ReactNode
}) {
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [toast, setToast] = useState<CopyToastState | null>(null)
  const iconTimerRef = useRef<number | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (iconTimerRef.current !== null) {
        window.clearTimeout(iconTimerRef.current)
      }
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
      }
    }
  }, [])

  if (items.length === 0 && !trailingItem) return null

  function showToast(type: 'success' | 'error', message: string) {
    const id = Date.now()
    setToast({ id, type, message, visible: false })
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setToast((prev) => (prev && prev.id === id ? { ...prev, visible: true } : prev))
      })
    })

    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current)
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? { ...prev, visible: false } : prev))
    }, 3000)
  }

  async function handleCopy(item: SocialItem) {
    if (!item.copyValue) return
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard API unavailable')
      }
      await navigator.clipboard.writeText(item.copyValue)
      setCopiedId(item.id)
      if (iconTimerRef.current !== null) {
        window.clearTimeout(iconTimerRef.current)
      }
      iconTimerRef.current = window.setTimeout(() => {
        setCopiedId(null)
      }, 2200)
      showToast('success', `${item.copyValue}已複製`)
    } catch {
      showToast('error', `複製失敗，請手動複製：${item.copyValue}`)
    }
  }

  const toastNode =
    toast && typeof document !== 'undefined'
      ? createPortal(
          <div
            className={[
              'copy-toast',
              toast.type === 'success' ? 'is-success' : 'is-error',
              toast.visible ? 'is-visible' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            role="status"
            aria-live="polite"
          >
            <span className="copy-toast-icon" aria-hidden="true">
              {toast.type === 'success' ? (
                <Check size={16} strokeWidth={2.5} />
              ) : (
                <AlertCircle size={16} strokeWidth={2.2} />
              )}
            </span>
            <span className="copy-toast-text">{toast.message}</span>
          </div>,
          document.body,
        )
      : null

  return (
    <MotionConfig reducedMotion="user">
      <div className="sidebar-socials-wrap">
        <ul className="sidebar-socials" aria-label="社群連結">
          {items.map((item) => {
            if (item.href) {
              return (
                <li key={item.id}>
                  <a
                    className="social-icon-btn"
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={item.label}
                    data-tooltip={item.label}
                  >
                    <SocialIcon platform={item.platform} />
                  </a>
                </li>
              )
            }

            const copied = copiedId === item.id
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className={
                    copied ? 'social-icon-btn is-copied' : 'social-icon-btn'
                  }
                  aria-label={
                    copied ? `${item.copyValue}已複製` : `${item.label}（點擊複製）`
                  }
                  data-tooltip={item.label}
                  onClick={() => void handleCopy(item)}
                >
                  <span className="social-copy-glyph" aria-hidden="true">
                    <AnimatePresence mode="wait" initial={false}>
                      {copied ? (
                        <motion.span
                          key="check"
                          className="social-glyph-check"
                          initial={{ opacity: 0, scale: 0.4 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.4 }}
                          transition={{
                            type: 'spring',
                            stiffness: 460,
                            damping: 20,
                          }}
                        >
                          <Check size={16} strokeWidth={2.5} />
                        </motion.span>
                      ) : (
                        <motion.span
                          key="icon"
                          className="social-glyph-idle"
                          initial={{ opacity: 0, scale: 0.7 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.7 }}
                          transition={{ duration: 0.14 }}
                        >
                          <SocialIcon platform={item.platform} />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                </button>
              </li>
            )
          })}
          {trailingItem && <li>{trailingItem}</li>}
        </ul>
      </div>
      {toastNode}
    </MotionConfig>
  )
}
