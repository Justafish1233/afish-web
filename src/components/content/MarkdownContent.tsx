import type { CSSProperties } from 'react'
import ReactMarkdown from 'react-markdown'
import rehypeRaw from 'rehype-raw'
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize'
import remarkGfm from 'remark-gfm'
import { assetUrl } from '../../lib/content'

const sanitizeSchema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), 'small', 'mark', 'u'],
}

const SIZE_TOKEN_RE =
  /^(?:(\d+(?:\.\d+)?)(%|px|rem|em)?|(\d+(?:\.\d+)?)x(\d+(?:\.\d+)?))$/i

function resolveImage(src = ''): string {
  if (/^(https?:|data:|blob:)/i.test(src)) return src
  return assetUrl(src.replace(/^\.\//, ''))
}

function parseImageAlt(rawAlt = ''): { alt: string; style?: CSSProperties } {
  const parts = rawAlt.split('|')
  if (parts.length < 2) {
    return { alt: rawAlt }
  }

  const candidate = parts[parts.length - 1].trim()
  const match = SIZE_TOKEN_RE.exec(candidate)
  if (!match) {
    return { alt: rawAlt }
  }

  const alt = parts.slice(0, -1).join('|').trim()
  if (match[3] && match[4]) {
    return {
      alt,
      style: {
        width: `${match[3]}px`,
        maxHeight: `${match[4]}px`,
        objectFit: 'contain',
      },
    }
  }

  const value = match[1]
  const unit = match[2]?.toLowerCase() ?? 'px'
  return {
    alt,
    style: { width: `${value}${unit}` },
  }
}

export function MarkdownContent({ source }: { source: string }) {
  return (
    <div className="markdown-content">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, [rehypeSanitize, sanitizeSchema]]}
        components={{
          p: ({ node, children, ...props }) => {
            const meaningful = (node?.children ?? []).filter(
              (child) =>
                !(
                  (child.type === 'text' && child.value.trim() === '') ||
                  (child.type === 'element' && child.tagName === 'br')
                ),
            )
            const isImageRow =
              meaningful.length >= 2 &&
              meaningful.every(
                (child) => child.type === 'element' && child.tagName === 'img',
              )
            if (isImageRow) {
              const cols = Math.min(meaningful.length, 3)
              return (
                <div
                  className="markdown-image-row"
                  style={{ '--image-cols': String(cols) } as CSSProperties}
                >
                  {children}
                </div>
              )
            }
            return <p {...props}>{children}</p>
          },
          img: ({ src, alt, style, ...props }) => {
            const parsed = parseImageAlt(alt)
            return (
              <img
                {...props}
                src={resolveImage(src)}
                alt={parsed.alt}
                style={parsed.style ? { ...style, ...parsed.style } : style}
                loading="lazy"
                decoding="async"
              />
            )
          },
          a: ({ href, children, ...props }) => {
            const external = href ? /^https?:\/\//i.test(href) : false
            return (
              <a
                {...props}
                href={href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noreferrer' : undefined}
              >
                {children}
              </a>
            )
          },
        }}
      >
        {source}
      </ReactMarkdown>
    </div>
  )
}
