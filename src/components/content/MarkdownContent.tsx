import {
  Children,
  isValidElement,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { X, ZoomIn } from 'lucide-react'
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

function isSpacerNode(node: ReactNode): boolean {
  if (typeof node === 'string') return node.trim() === ''
  return isValidElement(node) && node.type === 'br'
}

function isImageElement(node: ReactNode): boolean {
  if (!isValidElement(node)) return false
  if (node.type === 'img') return true
  const props = node.props as {
    src?: unknown
    className?: unknown
  } | null
  if (!props) return false
  if (typeof props.src === 'string') return true
  return (
    typeof props.className === 'string' &&
    props.className.split(/\s+/).includes('markdown-image-trigger')
  )
}

function renderParagraphOrImageRows(
  children: ReactNode,
  pProps: Record<string, unknown>,
): ReactNode {
  const nodes = Children.toArray(children)
  const blocks: Array<
    | { kind: 'p'; nodes: ReactNode[] }
    | { kind: 'row'; nodes: ReactNode[] }
  > = []

  let i = 0
  let textRun: ReactNode[] = []

  const flushText = () => {
    const hasContent = textRun.some((item) => !isSpacerNode(item))
    if (hasContent) {
      blocks.push({ kind: 'p', nodes: textRun })
    }
    textRun = []
  }

  while (i < nodes.length) {
    if (isImageElement(nodes[i])) {
      const imgs: ReactNode[] = [nodes[i]]
      let j = i + 1
      while (j < nodes.length) {
        if (isImageElement(nodes[j])) {
          imgs.push(nodes[j])
          j += 1
        } else if (isSpacerNode(nodes[j])) {
          let lookahead = j + 1
          while (lookahead < nodes.length && isSpacerNode(nodes[lookahead])) {
            lookahead += 1
          }
          if (lookahead < nodes.length && isImageElement(nodes[lookahead])) {
            j = lookahead
          } else {
            break
          }
        } else {
          break
        }
      }

      if (imgs.length >= 2) {
        flushText()
        blocks.push({ kind: 'row', nodes: imgs })
        i = j
        continue
      }
    }

    textRun.push(nodes[i])
    i += 1
  }
  flushText()

  if (blocks.length === 1 && blocks[0].kind === 'p') {
    return <p {...pProps}>{children}</p>
  }

  return (
    <>
      {blocks.map((block, index) =>
        block.kind === 'row' ? (
          <div
            key={`row-${index}`}
            className="markdown-image-row"
            style={
              {
                '--image-cols': String(Math.min(block.nodes.length, 3)),
              } as CSSProperties
            }
          >
            {block.nodes}
          </div>
        ) : (
          <p key={`p-${index}`} {...pProps}>
            {block.nodes}
          </p>
        ),
      )}
    </>
  )
}

export function MarkdownContent({ source }: { source: string }) {
  const [zoomedImage, setZoomedImage] = useState<{
    src: string
    alt: string
  } | null>(null)

  return (
    <div className="markdown-content">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, [rehypeSanitize, sanitizeSchema]]}
        components={{
          p: ({ node: _node, children, ...props }) =>
            renderParagraphOrImageRows(children, props),
          img: ({ src, alt, style, ...props }) => {
            const parsed = parseImageAlt(alt)
            const resolvedSrc = resolveImage(src)
            const triggerStyle: CSSProperties | undefined = parsed.style?.width
              ? { width: parsed.style.width, maxWidth: '100%' }
              : undefined
            const imgStyle: CSSProperties | undefined = parsed.style
              ? {
                  ...style,
                  maxHeight: parsed.style.maxHeight,
                  objectFit: parsed.style.objectFit,
                }
              : style
            const label = parsed.alt
              ? `放大檢視圖片：${parsed.alt}`
              : '放大檢視圖片'

            return (
              <button
                type="button"
                className="markdown-image-trigger"
                style={triggerStyle}
                aria-label={label}
                onClick={() =>
                  setZoomedImage({ src: resolvedSrc, alt: parsed.alt })
                }
              >
                <img
                  {...props}
                  src={resolvedSrc}
                  alt={parsed.alt}
                  style={imgStyle}
                  loading="lazy"
                  decoding="async"
                />
                <span className="markdown-image-zoom-hint" aria-hidden="true">
                  <ZoomIn size={14} />
                </span>
              </button>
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

      <Dialog.Root
        open={zoomedImage !== null}
        onOpenChange={(open) => {
          if (!open) setZoomedImage(null)
        }}
      >
        <Dialog.Portal>
          <Dialog.Backdrop className="image-lightbox-backdrop" />
          <Dialog.Popup className="image-lightbox-popup">
            <Dialog.Title className="sr-only">
              {zoomedImage?.alt || '圖片放大檢視'}
            </Dialog.Title>
            <Dialog.Description className="sr-only">
              按 Esc 或點擊關閉按鈕即可關閉放大圖片。
            </Dialog.Description>
            <Dialog.Close
              className="icon-button image-lightbox-close"
              aria-label="關閉放大圖片"
            >
              <X aria-hidden="true" size={18} />
            </Dialog.Close>
            {zoomedImage && (
              <figure className="image-lightbox-figure">
                <img
                  className="image-lightbox-img"
                  src={zoomedImage.src}
                  alt={zoomedImage.alt}
                />
                {zoomedImage.alt && (
                  <figcaption className="image-lightbox-caption">
                    {zoomedImage.alt}
                  </figcaption>
                )}
              </figure>
            )}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}
