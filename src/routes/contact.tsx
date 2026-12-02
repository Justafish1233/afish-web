import { createFileRoute } from '@tanstack/react-router'
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Camera,
  Code2,
  Globe,
  Link as LinkIcon,
  Mail,
} from 'lucide-react'
import { assetUrl, friends, site } from '../lib/content'

export const Route = createFileRoute('/contact')({
  head: () => ({
    meta: [
      { title: `友站列表｜${site.name}` },
      {
        name: 'description',
        content: `${site.name} 的友站列表與聯絡方式。`,
      },
    ],
  }),
  component: FriendsPage,
})

const icons = {
  web: Globe,
  globe: Globe,
  mail: Mail,
  github: Code2,
  instagram: Camera,
  linkedin: BriefcaseBusiness,
  link: LinkIcon,
} as const

function resolveAvatar(avatar: string): string {
  if (/^(https?:|data:|blob:)/i.test(avatar)) return avatar
  return assetUrl(avatar)
}

function FriendsPage() {
  return (
    <div className="content-page friends-page">
      <header className="friends-heading">
        <div className="friends-title-row">
          <h1 className="page-heading-bilingual">
            <span className="page-heading-en">friends</span>
            <span className="page-heading-zh">友站列表</span>
          </h1>
          {friends.length > 0 && (
            <span className="friends-count">共 {friends.length} 位</span>
          )}
        </div>
        <p className="lead friends-subtitle">
          程式小白!努力升級!向各位大老看齊!
        </p>
      </header>

      {friends.length > 0 ? (
        <div className="friends-grid">
          {friends.map((friend) => (
            <article className="friend-card" key={friend.id}>
              {friend.avatar ? (
                <img
                  className="friend-avatar"
                  src={resolveAvatar(friend.avatar)}
                  alt={`${friend.name} 的頭像`}
                  loading="lazy"
                />
              ) : (
                <div className="friend-avatar friend-avatar-fallback" aria-hidden="true">
                  {friend.name.slice(0, 1)}
                </div>
              )}
              <h2>{friend.name}</h2>
              {friend.description && <p>{friend.description}</p>}
              {friend.links.length > 0 && (
                <ul className="friend-links" aria-label={`${friend.name} 的連結`}>
                  {friend.links.map((link) => {
                    const Icon =
                      icons[link.icon as keyof typeof icons] ?? Globe
                    const external = /^https?:\/\//i.test(link.href)
                    return (
                      <li key={link.href}>
                        <a
                          href={link.href}
                          target={external ? '_blank' : undefined}
                          rel={external ? 'noreferrer' : undefined}
                          aria-label={`${friend.name}：${link.label}`}
                          title={link.label}
                        >
                          <Icon size={17} aria-hidden="true" />
                        </a>
                      </li>
                    )
                  })}
                </ul>
              )}
            </article>
          ))}
        </div>
      ) : (
        <p className="empty-state">目前尚未新增友站，之後會陸續放上來。</p>
      )}

      {site.contact.length > 0 && (
        <section className="content-section">
          <h2>聯絡方式</h2>
          <ul className="contact-list">
            {site.contact.map((item) => {
              const Icon = icons[item.icon as keyof typeof icons] ?? LinkIcon
              const external = /^https?:\/\//i.test(item.href)
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noreferrer' : undefined}
                  >
                    <Icon size={20} aria-hidden="true" />
                    <span>{item.label}</span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}
