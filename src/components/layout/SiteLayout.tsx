import { Outlet } from '@tanstack/react-router'
import { assetUrl, site } from '../../lib/content'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'

export function SiteLayout() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        跳至主要內容
      </a>
      {site.backgroundImage && (
        <div className="site-bg" aria-hidden="true">
          <img
            className="site-bg-image"
            src={assetUrl(site.backgroundImage)}
            alt=""
            decoding="async"
          />
          <div className="site-bg-scrim" />
        </div>
      )}
      <div className="site-shell">
        <SiteHeader />
        <div className="content-column">
          <main id="main-content" className="main-content" tabIndex={-1}>
            <Outlet />
          </main>
          <SiteFooter />
        </div>
      </div>
    </>
  )
}
