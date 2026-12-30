import { z } from 'zod'

function isValidIsoDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

const text = z.string().trim().min(1, '不可為空字串')
const labelOrNumberText = z.preprocess(
  (value) => (typeof value === 'number' ? String(value) : value),
  text,
)
const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, '日期格式必須為 YYYY-MM-DD')
  .refine(isValidIsoDate, '日期必須是有效的日曆日期（YYYY-MM-DD）')
const orderField = z.number().int('order 必須為整數').optional()

const linkSchema = z.object({
  label: text,
  href: text,
  icon: z.string().trim().min(1).optional(),
})

const orderedLinkSchema = linkSchema.extend({
  order: orderField,
})

const musicTrackSchema = z.object({
  title: text,
  artist: text,
  src: text,
  duration: z.string().trim().min(1).optional(),
  bpm: z.number().positive().optional(),
  color: z.string().trim().min(1).optional(),
  note: z.string().trim().min(1).optional(),
  order: orderField,
})

const socialItemSchema = z.object({
  id: text,
  platform: z.enum(['discord', 'github', 'twitter', 'x', 'instagram', 'link']),
  label: text,
  href: z.string().trim().min(1).optional(),
  copyValue: z.string().trim().min(1).optional(),
  order: orderField,
})

export const siteSchema = z.object({
  name: text,
  avatar: z.string().trim().min(1).optional(),
  avatarAlt: z.string().trim().optional(),
  backgroundImage: z.string().trim().min(1).optional(),
  aliases: z.array(text).default([]),
  tagline: z.union([text, z.array(text).min(1, 'tagline 不可為空')]),
  description: z.string().trim().min(1).optional(),
  location: z.string().trim().min(1).optional(),
  introduction: z.array(text).default([]),
  contact: z
    .array(orderedLinkSchema)
    .default([])
    .superRefine((items, ctx) => {
      const seen = new Set<string>()
      items.forEach((item, index) => {
        if (seen.has(item.href)) {
          ctx.addIssue({
            code: 'custom',
            path: [index, 'href'],
            message: `重複的聯絡連結：${item.href}`,
          })
        }
        seen.add(item.href)
      })
    }),
  music: z
    .array(musicTrackSchema)
    .default([])
    .superRefine((items, ctx) => {
      const seen = new Set<string>()
      items.forEach((item, index) => {
        if (seen.has(item.src)) {
          ctx.addIssue({
            code: 'custom',
            path: [index, 'src'],
            message: `重複的音檔路徑：${item.src}`,
          })
        }
        seen.add(item.src)
      })
    }),
  musicIntro: z.string().trim().min(1).optional(),
  socials: z.array(socialItemSchema).default([]),
  competitions: z.array(text).default([]),
})

export const projectsSchema = z
  .array(
    z.object({
      slug: text,
      title: text,
      description: text,
      date: isoDate.optional(),
      order: orderField,
      tags: z.array(text).default([]),
      links: z.array(linkSchema).default([]),
      image: z.string().trim().min(1).optional(),
      imageAlt: z.string().trim().min(1).optional(),
      featured: z.boolean().default(false),
    }),
  )
  .superRefine((items, ctx) => {
    const slugs = new Set<string>()
    items.forEach((item, index) => {
      if (slugs.has(item.slug)) {
        ctx.addIssue({
          code: 'custom',
          path: [index, 'slug'],
          message: `重複的 slug：${item.slug}`,
        })
      }
      slugs.add(item.slug)
    })
  })

const periodField = z
  .preprocess(
    (value) => (typeof value === 'number' ? String(value) : value),
    z.string().trim().min(1).optional(),
  )

const detailItemSchema = z.union([
  text,
  z.object({
    period: periodField,
    text,
  }),
])

const experienceEntrySchema = z.object({
  id: text,
  period: periodField,
  title: text,
  organization: z.string().trim().min(1).optional(),
  description: z.string().trim().min(1).optional(),
  details: z.array(detailItemSchema).default([]),
  order: orderField,
})

function ensureUniqueIds<T extends { id: string }>(
  items: T[],
  ctx: z.RefinementCtx,
  label: string,
) {
  const ids = new Set<string>()
  items.forEach((item, index) => {
    if (ids.has(item.id)) {
      ctx.addIssue({
        code: 'custom',
        path: [index, 'id'],
        message: `重複的${label} id：${item.id}`,
      })
    }
    ids.add(item.id)
  })
}

const skillEntrySchema = z.union([
  text,
  z.object({
    category: text,
    items: z.array(text).min(1, '技能項目至少需要一筆'),
    order: orderField,
  }),
])

export const experienceSchema = z.object({
  work: z
    .array(experienceEntrySchema)
    .default([])
    .superRefine((items, ctx) => ensureUniqueIds(items, ctx, '工作經歷')),
  education: z
    .array(experienceEntrySchema)
    .default([])
    .superRefine((items, ctx) => ensureUniqueIds(items, ctx, '學歷')),
  clubs: z
    .array(experienceEntrySchema)
    .default([])
    .superRefine((items, ctx) => ensureUniqueIds(items, ctx, '社團')),
  competitions: z
    .array(experienceEntrySchema)
    .default([])
    .superRefine((items, ctx) => ensureUniqueIds(items, ctx, '比賽')),
  skills: z
    .preprocess(
      (value) => (value === null ? [] : value),
      z.array(skillEntrySchema),
    )
    .default([])
    .superRefine((items, ctx) => {
      const categories = new Set<string>()
      items.forEach((item, index) => {
        if (typeof item === 'string') return
        if (categories.has(item.category)) {
          ctx.addIssue({
            code: 'custom',
            path: [index, 'category'],
            message: `重複的技能分類：${item.category}`,
          })
        }
        categories.add(item.category)
      })
    }),
})

const ratingField = z.number().int().min(1).max(5).optional()

const optionalText = z.preprocess(
  (value) =>
    value === null || (typeof value === 'string' && value.trim() === '')
      ? undefined
      : value,
  z.string().trim().min(1).optional(),
)

const tagListField = z
  .preprocess(
    (value) => {
      if (value === null || value === undefined) return []
      if (typeof value === 'string') {
        const trimmed = value.trim()
        return trimmed ? [trimmed] : []
      }
      if (Array.isArray(value)) {
        return value.filter(
          (item) => typeof item !== 'string' || item.trim() !== '',
        )
      }
      return value
    },
    z.array(z.string().trim().min(1)),
  )
  .transform((items) => Array.from(new Set(items)))
  .default([])

const bookQuoteSchema = z.union([
  text,
  z.object({
    text,
    page: labelOrNumberText.optional(),
    note: optionalText,
  }),
])

export const bookFrontmatterSchema = z.object({
  id: labelOrNumberText.optional(),
  title: labelOrNumberText,
  author: optionalText,
  category: tagListField,
  status: optionalText,
  rating: ratingField,
  cover: optionalText,
  note: optionalText,
  quotes: z.array(bookQuoteSchema).default([]),
  review: z.union([text, z.array(text).min(1)]).optional(),
  link: linkSchema.optional(),
  order: orderField,
})

const bookshelfItemSchema = bookFrontmatterSchema.extend({
  id: labelOrNumberText,
})

function preprocessGameGenre<T extends z.ZodTypeAny>(schema: T) {
  return z.preprocess((value) => {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      const record = value as Record<string, unknown>
      if (record.genre === undefined && record.gener !== undefined) {
        return { ...record, genre: record.gener }
      }
    }
    return value
  }, schema)
}

export const gameFrontmatterSchema = preprocessGameGenre(
  z.object({
    id: labelOrNumberText.optional(),
    title: labelOrNumberText,
    platform: optionalText,
    genre: tagListField,
    status: optionalText,
    rating: ratingField,
    cover: optionalText,
    note: optionalText,
    quotes: z.array(bookQuoteSchema).default([]),
    review: z.union([text, z.array(text).min(1)]).optional(),
    link: linkSchema.optional(),
    order: orderField,
  }),
)

const gameLibraryItemSchema = preprocessGameGenre(
  z.object({
    id: labelOrNumberText,
    title: labelOrNumberText,
    platform: optionalText,
    genre: tagListField,
    status: optionalText,
    rating: ratingField,
    cover: optionalText,
    note: optionalText,
    quotes: z.array(bookQuoteSchema).default([]),
    review: z.union([text, z.array(text).min(1)]).optional(),
    link: linkSchema.optional(),
    order: orderField,
  }),
)

export const vtuberFrontmatterSchema = z.object({
  id: optionalText,
  name: text,
  affiliation: optionalText,
  oshi: z.boolean().default(false),
  avatar: optionalText,
  tags: z.array(text).default([]),
  note: optionalText,
  links: z.array(linkSchema).default([]),
  order: orderField,
})

const vtuberItemSchema = vtuberFrontmatterSchema.extend({
  id: text,
})

export const interestMetaSchema = z.object({
  id: text,
  title: text,
  description: text,
  paragraphs: z.array(text).default([]),
  details: z.array(text).default([]),
  links: z.array(linkSchema).default([]),
  order: orderField,
})

export const interestsMetaSchema = z
  .array(interestMetaSchema)
  .superRefine((items, ctx) => ensureUniqueIds(items, ctx, '興趣專區'))

export const interestItemSchema = z.object({
  id: text,
  title: text,
  description: text,
  paragraphs: z.array(text).default([]),
  details: z.array(text).default([]),
  links: z.array(linkSchema).default([]),
  bookshelf: z
    .array(bookshelfItemSchema)
    .default([])
    .superRefine((items, ctx) => ensureUniqueIds(items, ctx, '書櫃')),
  gameLibrary: z
    .array(gameLibraryItemSchema)
    .default([])
    .superRefine((items, ctx) => ensureUniqueIds(items, ctx, '遊戲庫')),
  vtubers: z
    .array(vtuberItemSchema)
    .default([])
    .superRefine((items, ctx) => ensureUniqueIds(items, ctx, 'Vtuber')),
  order: orderField,
})

export const interestsSchema = z
  .array(interestItemSchema)
  .superRefine((items, ctx) => {
    const ids = new Set<string>()
    items.forEach((item, index) => {
      if (ids.has(item.id)) {
        ctx.addIssue({
          code: 'custom',
          path: [index, 'id'],
          message: `重複的 id：${item.id}`,
        })
      }
      ids.add(item.id)
    })
  })

export const friendsSchema = z
  .preprocess(
    (value) => (value === null ? [] : value),
    z.array(
      z.object({
        id: optionalText,
        name: text,
        href: optionalText,
        description: optionalText,
        avatar: optionalText,
        links: z.array(linkSchema).default([]),
        order: orderField,
      }),
    ),
  )
  .superRefine((items, ctx) => {
    const ids = new Set<string>()
    items.forEach((item, index) => {
      if (!item.id) return
      if (ids.has(item.id)) {
        ctx.addIssue({
          code: 'custom',
          path: [index, 'id'],
          message: `重複的友站 id：${item.id}`,
        })
      }
      ids.add(item.id)
    })
  })
  .transform((items) =>
    items.map((item, index) => {
      const links =
        item.href && !item.links.some((link) => link.href === item.href)
          ? [{ label: item.name, href: item.href, icon: 'globe' }, ...item.links]
          : item.links
      return {
        ...item,
        id: item.id ?? `friend-${String(index + 1).padStart(4, '0')}`,
        links,
      }
    }),
  )

export const articleFrontmatterSchema = z
  .object({
    title: text,
    date: isoDate,
    description: text,
    slug: text.optional(),
    tags: z.array(text).default([]),
    parts: z.boolean().default(false),
    order: orderField,
    image: z.string().trim().min(1).optional(),
    imageAlt: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.image && (!data.imageAlt || !data.imageAlt.trim())) {
      ctx.addIssue({
        code: 'custom',
        path: ['imageAlt'],
        message: '有封面圖片時必須填寫 imageAlt',
      })
    }
  })

export type SiteData = Omit<z.infer<typeof siteSchema>, 'tagline' | 'description'> & {
  tagline: string
  taglineLines: string[]
  description: string
}
export type Project = z.infer<typeof projectsSchema>[number]
export type ExperienceData = z.infer<typeof experienceSchema>
export type ExperienceEntry = ExperienceData['work'][number]
export type ExperienceDetail = ExperienceEntry['details'][number]
export type Interest = z.infer<typeof interestsSchema>[number]
export type BookItem = Interest['bookshelf'][number]
export type GameItem = Interest['gameLibrary'][number]
export type VtuberItem = Interest['vtubers'][number]
export type Friend = z.infer<typeof friendsSchema>[number]
export type MusicTrack = SiteData['music'][number]
export type SocialItem = SiteData['socials'][number]
export type Article = z.infer<typeof articleFrontmatterSchema> & {
  slug: string
  body: string
}
