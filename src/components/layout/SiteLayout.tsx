import { Outlet } from '@tanstack/react-router'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'

export function SiteLayout() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        跳至主要內容
      </a>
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
