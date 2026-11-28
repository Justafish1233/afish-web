import { Link } from '@tanstack/react-router'

export const NAV_LINKS = [
  { to: '/', label: '首頁' },
  { to: '/about', label: '關於我' },
  { to: '/projects', label: '專案' },
  { to: '/articles', label: '文章' },
  { to: '/interests', label: '興趣' },
  { to: '/contact', label: '聯絡' },
] as const

type SiteNavProps = {
  onNavigate?: () => void
}

export function SiteNav({ onNavigate }: SiteNavProps) {
  return (
    <ul className="nav-list">
      {NAV_LINKS.map((item) => (
        <li key={item.to}>
          <Link
            to={item.to}
            activeOptions={{ exact: item.to === '/' }}
            activeProps={{ className: 'nav-link is-active', 'aria-current': 'page' }}
            inactiveProps={{ className: 'nav-link' }}
            onClick={onNavigate}
          >
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  )
}
