import { parse as parseYaml } from 'yaml'
import { ZodError } from 'zod'
import {
  articleFrontmatterSchema,
  bookFrontmatterSchema,
  experienceSchema,
  friendsSchema,
  gameFrontmatterSchema,
  interestsMetaSchema,
  projectsSchema,
  siteSchema,
  vtuberFrontmatterSchema,
  type Article,
  type BookItem,
  type ExperienceData,
  type ExperienceEntry,
  type Friend,
  type GameItem,
  type Interest,
  type Project,
  type SiteData,
  type VtuberItem,
} from './content-schema'

const yamlFiles = import.meta.glob<string>('../content/*.yaml', {
  eager: true,
  query: '?raw',
  import: 'default',
})

const readingFiles = import.meta.glob<string>('../content/reading/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
})

const gameFiles = import.meta.glob<string>('../content/game/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
})

const vtuberFiles = import.meta.glob<string>('../content/vtuber/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
})

const markdownFiles = import.meta.glob<string>('../content/articles/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
})

function formatZodError(error: unknown): string {
  if (error instanceof ZodError) {
    return error.issues
      .map((issue) => {
        const field = issue.path.length > 0 ? issue.path.join('.') : '(根層級)'
        return `欄位「${field}」：${issue.message}`
      })
      .join('；')
  }
  return error instanceof Error ? error.message : String(error)
}

function compareOrder(a?: number, b?: number): number {
  return (a ?? Number.MAX_SAFE_INTEGER) - (b ?? Number.MAX_SAFE_INTEGER)
}

function sortExperienceEntries(entries: ExperienceEntry[]): ExperienceEntry[] {
  return [...entries].sort(
    (a, b) =>
      compareOrder(a.order, b.order) ||
      (b.period ?? '').localeCompare(a.period ?? '') ||
      a.id.localeCompare(b.id),
  )
}

function loadYaml<T>(
  filename: string,
  schema: { parse: (value: unknown) => T },
): T {
  const key = `../content/${filename}`
  const source = yamlFiles[key]
  if (!source) {
    throw new Error(`找不到內容檔：src/content/${filename}`)
  }
  try {
    return schema.parse(parseYaml(source))
  } catch (error) {
    throw new Error(`src/content/${filename} 驗證失敗：${formatZodError(error)}`)
  }
}

const rawSite = loadYaml('site.yaml', siteSchema)
const taglineLines = Array.isArray(rawSite.tagline)
  ? rawSite.tagline
  : [rawSite.tagline]
const taglineText = taglineLines.join(' ')

export const site: SiteData = {
  ...rawSite,
  tagline: taglineText,
  taglineLines,
  description: rawSite.description ?? taglineText,
  contact: [...rawSite.contact].sort(
    (a, b) => compareOrder(a.order, b.order) || a.href.localeCompare(b.href),
  ),
  music: [...rawSite.music].sort(
    (a, b) => compareOrder(a.order, b.order) || a.title.localeCompare(b.title),
  ),
  socials: [...rawSite.socials].sort(
    (a, b) => compareOrder(a.order, b.order) || a.id.localeCompare(b.id),
  ),
}

export const projects: Project[] = loadYaml('projects.yaml', projectsSchema).sort(
  (a, b) =>
    compareOrder(a.order, b.order) ||
    (b.date ?? '').localeCompare(a.date ?? '') ||
    a.slug.localeCompare(b.slug),
)

const rawExperience = loadYaml('experience.yaml', experienceSchema)
export const experience: ExperienceData = {
  work: sortExperienceEntries(rawExperience.work),
  education: sortExperienceEntries(rawExperience.education),
  clubs: sortExperienceEntries(rawExperience.clubs),
  competitions: sortExperienceEntries(rawExperience.competitions),
  skills: [...rawExperience.skills].sort((a, b) => {
    if (typeof a === 'string' || typeof b === 'string') return 0
    return (
      compareOrder(a.order, b.order) || a.category.localeCompare(b.category)
    )
  }),
}

function sortByOrderAndId<T extends { id: string; order?: number }>(
  items: T[],
): T[] {
  return [...items].sort(
    (a, b) => compareOrder(a.order, b.order) || a.id.localeCompare(b.id),
  )
}

function parseMarkdownCollection<TData, TItem>(
  files: Record<string, string>,
  schema: { parse: (value: unknown) => TData },
  dirLabel: string,
  mapEntry: (data: TData, body: string, filename: string) => TItem,
  getId: (item: TItem) => string,
): TItem[] {
  const seenIds = new Set<string>()
  return Object.entries(files).map(([file, source]) => {
    const sourcePath = file.replace('../', 'src/')
    const filename = file.split('/').at(-1)?.replace(/\.md$/, '') ?? file
    const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
    if (!match) {
      throw new Error(`${sourcePath} 缺少 YAML frontmatter`)
    }
    let item: TItem
    try {
      const data = schema.parse(parseYaml(match[1]))
      const body = source.slice(match[0].length).trim()
      item = mapEntry(data, body, filename)
    } catch (error) {
      throw new Error(`${sourcePath} frontmatter 驗證失敗：${formatZodError(error)}`)
    }
    const id = getId(item)
    if (seenIds.has(id)) {
      throw new Error(`${dirLabel} 發現重複的 id：「${id}」`)
    }
    seenIds.add(id)
    return item
  })
}

const books: BookItem[] = sortByOrderAndId(
  parseMarkdownCollection(
    readingFiles,
    bookFrontmatterSchema,
    'src/content/reading',
    (data, body, filename) => ({
      ...data,
      id: data.id ?? filename,
      review: data.review ?? (body.length > 0 ? body : undefined),
    }),
    (item) => item.id,
  ),
)

const games: GameItem[] = sortByOrderAndId(
  parseMarkdownCollection(
    gameFiles,
    gameFrontmatterSchema,
    'src/content/game',
    (data, body, filename) => ({
      ...data,
      id: data.id ?? filename,
      review: data.review ?? (body.length > 0 ? body : undefined),
    }),
    (item) => item.id,
  ),
)

const vtubers: VtuberItem[] = sortByOrderAndId(
  parseMarkdownCollection(
    vtuberFiles,
    vtuberFrontmatterSchema,
    'src/content/vtuber',
    (data, body, filename) => ({
      ...data,
      id: data.id ?? filename,
      note: data.note ?? (body.length > 0 ? body : undefined),
    }),
    (item) => item.id,
  ),
)

export const interests: Interest[] = loadYaml('interests.yaml', interestsMetaSchema)
  .map((meta) => ({
    ...meta,
    bookshelf: meta.id === 'reading' ? books : [],
    gameLibrary: meta.id === 'games' ? games : [],
    vtubers: meta.id === 'vtuber' ? vtubers : [],
  }))
  .sort((a, b) => compareOrder(a.order, b.order) || a.id.localeCompare(b.id))

export const friends: Friend[] = loadYaml('friends.yaml', friendsSchema).sort(
  (a, b) => compareOrder(a.order, b.order) || a.id.localeCompare(b.id),
)

export const articles: Article[] = parseMarkdownCollection(
  markdownFiles,
  articleFrontmatterSchema,
  'src/content/articles',
  (data, body, filename) => ({
    ...data,
    slug: data.slug ?? filename,
    body,
  }),
  (item) => item.slug,
).sort(
  (a, b) =>
    b.date.localeCompare(a.date) ||
    compareOrder(a.order, b.order) ||
    a.slug.localeCompare(b.slug),
)

export function getArticle(slug: string): Article | undefined {
  return articles.find((article) => article.slug === slug)
}

export function getInterest(id: string): Interest | undefined {
  return interests.find((item) => item.id === id)
}

export function getBook(bookId: string) {
  const reading = getInterest('reading')
  return reading?.bookshelf.find((book) => book.id === bookId)
}

export function getGame(gameId: string) {
  const games = getInterest('games')
  return games?.gameLibrary.find((game) => game.id === gameId)
}

export function assetUrl(path: string): string {
  if (/^(https?:|data:|blob:)/i.test(path)) return path
  return `${import.meta.env.BASE_URL}${path.replace(/^\.\//, '').replace(/^\//, '')}`
}

export function countArticleWords(markdown: string): number {
  const plain = markdown
    .replace(/!\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)]\([^)]*\)/g, '$1')
    .replace(/```[\s\S]*?```/g, (block) => block.replace(/```[^\n]*\n?/g, ' '))
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/[*_~`]/g, '')

  const cjkCount = (
    plain.match(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\u3040-\u30ff\uac00-\ud7af]/g) ??
    []
  ).length
  const nonCjkText = plain.replace(
    /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\u3040-\u30ff\uac00-\ud7af]/g,
    ' ',
  )
  const latinWords = (nonCjkText.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) ?? []).length
  return cjkCount + latinWords
}

function sumWords(values: Array<string | undefined>): number {
  let total = 0
  for (const val of values) {
    if (val) total += countArticleWords(val)
  }
  return total
}

export const totalSiteWords: number = (() => {
  const chunks: Array<string | undefined> = [
    site.name,
    ...site.aliases,
    ...site.taglineLines,
    site.description,
    site.location,
    ...site.introduction,
    site.musicIntro,
    ...site.competitions,
    ...site.music.flatMap((track) => [track.title, track.artist, track.note]),
    ...projects.flatMap((project) => [
      project.title,
      project.description,
      ...project.tags,
    ]),
    ...[
      ...experience.work,
      ...experience.education,
      ...experience.clubs,
      ...experience.competitions,
    ].flatMap((entry) => [
      entry.title,
      entry.organization,
      entry.description,
      ...entry.details.map((d) => (typeof d === 'string' ? d : d.text)),
    ]),
    ...experience.skills.flatMap((skill) =>
      typeof skill === 'string' ? [skill] : [skill.category, ...skill.items],
    ),
    ...interests.flatMap((item) => [
      item.title,
      item.description,
      ...item.paragraphs,
      ...item.details,
      ...item.bookshelf.flatMap((book) => [
        book.title,
        book.author,
        ...book.category,
        book.status,
        book.note,
        ...book.quotes.flatMap((q) =>
          typeof q === 'string' ? [q] : [q.text, q.note],
        ),
        ...(Array.isArray(book.review) ? book.review : [book.review]),
      ]),
      ...item.gameLibrary.flatMap((game) => [
        game.title,
        game.platform,
        ...game.genre,
        game.status,
        game.note,
        ...game.quotes.flatMap((q) =>
          typeof q === 'string' ? [q] : [q.text, q.note],
        ),
        ...(Array.isArray(game.review) ? game.review : [game.review]),
      ]),
      ...item.vtubers.flatMap((vtuber) => [
        vtuber.name,
        vtuber.affiliation,
        ...vtuber.tags,
        vtuber.note,
      ]),
    ]),
    ...friends.flatMap((friend) => [friend.name, friend.description]),
    ...articles.flatMap((article) => [
      article.title,
      article.description,
      ...article.tags,
      article.body,
    ]),
  ]
  return sumWords(chunks)
})()
