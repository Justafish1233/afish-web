import { useState } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { Link } from '@tanstack/react-router'
import { Menu, X } from 'lucide-react'
import { assetUrl, site } from '../../lib/content'
import { SidebarPlayer, SidebarPlayerToggle } from './SidebarPlayer'
import { SidebarSocials } from './SidebarSocials'
import { SiteNav } from './SiteNav'

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [playerOpen, setPlayerOpen] = useState(false)
  const [playing, setPlaying] = useState(false)

  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label={`${site.name}，回到首頁`}>
        {site.avatar && (
          <img
            className="brand-avatar"
            src={assetUrl(site.avatar)}
            alt=""
            aria-hidden="true"
          />
        )}
        <span>{site.name}</span>
      </Link>

      <nav className="desktop-nav" aria-label="主要導覽">
        <SiteNav />
      </nav>

      <div className="desktop-dock">
        <div className="desktop-player">
          <SidebarPlayer
            tracks={site.music}
            open={playerOpen}
            playing={playing}
            onPlayingChange={setPlaying}
          />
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
        <Dialog.Trigger className="mobile-menu-trigger" aria-label="開啟導覽選單">
          <Menu aria-hidden="true" size={16} />
          <span>選單</span>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Backdrop className="menu-backdrop" />
          <Dialog.Popup className="mobile-menu-panel">
            <div className="mobile-menu-heading">
              <Dialog.Title>網站導覽</Dialog.Title>
              <Dialog.Close className="icon-button" aria-label="關閉導覽選單">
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
    </header>
  )
}
