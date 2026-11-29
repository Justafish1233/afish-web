import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  BookOpen,
  FolderGit2,
  Home,
  Sparkles,
  UserRound,
  UsersRound,
} from 'lucide-react'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'

const NAV_LINKS = [
  { to: '/', label: 'home', icon: Home },
  { to: '/about', label: 'about', icon: UserRound },
  { to: '/articles', label: 'blog', icon: BookOpen },
  { to: '/projects', label: 'project', icon: FolderGit2 },
  { to: '/interests', label: 'interest', icon: Sparkles },
  { to: '/contact', label: 'friends', icon: UsersRound },
] as const

type SiteNavProps = {
  onNavigate?: () => void
}

function NavLinkItem({
  item,
  onNavigate,
}: {
  item: (typeof NAV_LINKS)[number]
  onNavigate?: () => void
}) {
  const [isHovered, setIsHovered] = useState(false)
  const Icon = item.icon

  return (
    <li>
      <Link
        to={item.to}
        activeOptions={{ exact: item.to === '/' }}
        activeProps={{ className: 'nav-link is-active', 'aria-current': 'page' }}
        inactiveProps={{ className: 'nav-link' }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => {
          setIsHovered(false)
          onNavigate?.()
        }}
      >
        <motion.span
          className="nav-pill"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {!isHovered && (
              <motion.span
                key="icon"
                className="nav-icon nav-icon-left"
                aria-hidden="true"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ type: 'spring', stiffness: 600, damping: 28 }}
              >
                <Icon size={16} strokeWidth={2} />
              </motion.span>
            )}
          </AnimatePresence>
          <motion.span layout="position" className="nav-label">
            {item.label}
          </motion.span>
          <AnimatePresence mode="popLayout" initial={false}>
            {isHovered && (
              <motion.span
                key="arrow"
                className="nav-icon nav-icon-right"
                aria-hidden="true"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ type: 'spring', stiffness: 600, damping: 28 }}
              >
                <ArrowRight size={16} strokeWidth={2} />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.span>
      </Link>
    </li>
  )
}

export function SiteNav({ onNavigate }: SiteNavProps) {
  return (
    <MotionConfig reducedMotion="user">
      <ul className="nav-list">
        {NAV_LINKS.map((item) => (
          <NavLinkItem key={item.to} item={item} onNavigate={onNavigate} />
        ))}
      </ul>
    </MotionConfig>
  )
}
