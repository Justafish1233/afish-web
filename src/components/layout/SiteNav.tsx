import { Link } from '@tanstack/react-router'

const NAV_LINKS = [
  { to: '/', label: 'home' },
  { to: '/about', label: 'about' },
  { to: '/articles', label: 'blog' },
  { to: '/projects', label: 'project' },
  { to: '/interests', label: 'interest' },
  { to: '/contact', label: 'friends' },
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
