import { Link } from '@tanstack/react-router'

export const NAV_LINKS = [
  { to: '/', label: 'home' },
  { to: '/about', label: 'about' },
  { to: '/projects', label: 'project' },
  { to: '/articles', label: 'article' },
  { to: '/interests', label: 'interest' },
  { to: '/contact', label: 'contact' },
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
