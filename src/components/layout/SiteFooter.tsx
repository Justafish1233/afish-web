import { useEffect, useState } from 'react'
import { site, totalSiteWords } from '../../lib/content'

const HIT_ENDPOINT =
  'https://abacus.jasoncameron.dev/hit/justafish1233.github.io/afish-web'
const INFO_ENDPOINT =
  'https://abacus.jasoncameron.dev/info/justafish1233.github.io/afish-web'
const SESSION_KEY = 'afish_visit_counted_v1'
const LOCAL_FALLBACK_KEY = 'afish_local_visits_v1'

let visitRequestPromise: Promise<number> | null = null

async function fetchVisitCount(): Promise<number> {
  if (typeof window === 'undefined') return 1

  try {
    const alreadyCounted = window.sessionStorage.getItem(SESSION_KEY) === '1'
    const endpoint = alreadyCounted ? INFO_ENDPOINT : HIT_ENDPOINT
    const response = await fetch(endpoint, { mode: 'cors' })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const data = (await response.json()) as { value?: unknown }
    if (typeof data.value === 'number' && Number.isFinite(data.value)) {
      window.sessionStorage.setItem(SESSION_KEY, '1')
      return data.value
    }
    throw new Error('Invalid counter payload')
  } catch {
    try {
      const prev = Number(window.localStorage.getItem(LOCAL_FALLBACK_KEY) ?? '0')
      const safePrev = Number.isFinite(prev) && prev >= 0 ? prev : 0
      const alreadyCounted = window.sessionStorage.getItem(SESSION_KEY) === '1'
      const next = alreadyCounted && safePrev > 0 ? safePrev : safePrev + 1
      window.localStorage.setItem(LOCAL_FALLBACK_KEY, String(next))
      window.sessionStorage.setItem(SESSION_KEY, '1')
      return next
    } catch {
      return 1
    }
  }
}

export function SiteFooter() {
  const [visitCount, setVisitCount] = useState<number | null>(null)

  useEffect(() => {
    let active = true
    if (!visitRequestPromise) {
      visitRequestPromise = fetchVisitCount()
    }
    void visitRequestPromise.then((count) => {
      if (active) setVisitCount(count)
    })
    return () => {
      active = false
    }
  }, [])

  return (
    <footer className="site-footer">
      <p>
        © {new Date().getFullYear()} {site.name}
      </p>
      <p className="site-footer-stats" aria-live="polite">
        <span>網站總字數：{totalSiteWords.toLocaleString('zh-TW')} 字</span>
        <span aria-hidden="true">·</span>
        <span>
          訪問次數：
          {visitCount !== null ? `${visitCount.toLocaleString('zh-TW')} 次` : '計算中...'}
        </span>
      </p>
    </footer>
  )
}
