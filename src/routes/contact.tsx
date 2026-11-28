import { createFileRoute } from '@tanstack/react-router'
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Camera,
  Code2,
  Link as LinkIcon,
  Mail,
} from 'lucide-react'
import { PageHeading } from '../components/content/PageHeading'
import { site } from '../lib/content'

export const Route = createFileRoute('/contact')({
  head: () => ({
    meta: [
      { title: `聯絡｜${site.name}` },
      {
        name: 'description',
        content: `透過電子郵件或社群平台聯絡 ${site.name}。`,
      },
    ],
  }),
  component: ContactPage,
})

const icons = {
  mail: Mail,
  github: Code2,
  instagram: Camera,
  linkedin: BriefcaseBusiness,
  link: LinkIcon,
} as const

function ContactPage() {
  return (
    <div className="content-page">
      <PageHeading
        eyebrow="SAY HELLO"
        title="聯絡"
        description="想聊聊合作、分享想法，或只是打聲招呼，都歡迎透過以下方式聯絡。"
      />
      {site.contact.length > 0 ? (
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
      ) : (
        <p className="empty-state">聯絡方式尚未新增。</p>
      )}
    </div>
  )
}
