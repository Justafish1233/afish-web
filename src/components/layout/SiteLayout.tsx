import { useRef } from 'react'
import { Outlet } from '@tanstack/react-router'
import { assetUrl, site } from '../../lib/content'
import { MusicPlayerProvider, SpotifyEmbedStage } from '../../lib/music-context'
import { ClickRipple } from '../ui/ClickRipple'
import { CursorFish } from '../ui/CursorFish'
import { SiteStarfield } from '../ui/SiteStarfield'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'

export function SiteLayout() {
  const contentColRef = useRef<HTMLDivElement>(null)

  return (
    <MusicPlayerProvider tracks={site.music} contentColRef={contentColRef}>
      <a className="skip-link" href="#main-content">
        跳至主要內容
      </a>
      <div className="site-bg" aria-hidden="true">
        {site.backgroundImage && (
          <img
            className="site-bg-image"
            src={assetUrl(site.backgroundImage)}
            alt=""
            decoding="async"
          />
        )}
        <div className="site-bg-scrim" />
        <SiteStarfield />
      </div>
      <div className="site-shell">
        <SiteHeader />
        <div className="content-column" ref={contentColRef}>
          <main id="main-content" className="main-content" tabIndex={-1}>
            <Outlet />
          </main>
          <SpotifyEmbedStage />
          <SiteFooter />
        </div>
      </div>
      <CursorFish />
      <ClickRipple />
    </MusicPlayerProvider>
  )
}
