import { useLayoutEffect } from 'react'
import { createRootRoute, HeadContent, Link } from '@tanstack/react-router'
import { createPortal } from 'react-dom'
import { SiteLayout } from '../components/layout/SiteLayout'
import { site } from '../lib/content'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { title: `${site.name}｜個人網站` },
      { name: 'description', content: site.description },
    ],
  }),
  component: RootComponent,
  notFoundComponent: NotFound,
})

function RootComponent() {
  useLayoutEffect(() => {
    document.head
      .querySelectorAll('[data-static-head]')
      .forEach((node) => node.remove())
  }, [])

  return (
    <>
      {createPortal(<HeadContent />, document.head)}
      <SiteLayout />
    </>
  )
}

function NotFound() {
  return (
    <section className="not-found content-page">
      <p className="eyebrow">404 / PAGE NOT FOUND</p>
      <h1>這個頁面找不到。</h1>
      <p>網址可能已經變更，或頁面尚未建立。</p>
      <Link className="text-link" to="/">
        回到首頁
      </Link>
    </section>
  )
}
