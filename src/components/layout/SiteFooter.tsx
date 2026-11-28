import { Link } from '@tanstack/react-router'
import { site } from '../../lib/content'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>
        © {new Date().getFullYear()} {site.name}
      </p>
      <Link to="/contact">
        保持聯絡 <span aria-hidden="true">↗</span>
      </Link>
    </footer>
  )
}
