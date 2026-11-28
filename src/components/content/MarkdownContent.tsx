import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { assetUrl } from '../../lib/content'

function resolveImage(src = ''): string {
  if (/^(https?:|data:|blob:)/i.test(src)) return src
  return assetUrl(src.replace(/^\.\//, ''))
}

export function MarkdownContent({ source }: { source: string }) {
  return (
    <div className="markdown-content">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          img: ({ src, alt, ...props }) => (
            <img
              {...props}
              src={resolveImage(src)}
              alt={alt ?? ''}
              loading="lazy"
              decoding="async"
            />
          ),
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
