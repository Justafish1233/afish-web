import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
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
} from '../src/lib/content-schema.ts'

const root = process.cwd()
const contentRoot = join(root, 'src', 'content')
const publicRoot = resolve(root, 'public')
const articlesDir = join(contentRoot, 'articles')
const readingDir = join(contentRoot, 'reading')
const gameDir = join(contentRoot, 'game')
const vtuberDir = join(contentRoot, 'vtuber')
const errors = []

function formatZodIssues(filePath, error) {
  if (error instanceof ZodError) {
    return error.issues.map((issue) => {
      const field = issue.path.length > 0 ? issue.path.join('.') : '(根層級)'
      return `${filePath} 欄位「${field}」：${issue.message}`
    })
  }
  return [`${filePath}：${error instanceof Error ? error.message : String(error)}`]
}

function checkPublicAsset(sourceFile, rawPath, kind) {
  if (/^(https?:|data:|blob:)/i.test(rawPath)) return
  const cleaned = rawPath.trim().replace(/^<|>$/g, '').replace(/^\.\//, '').replace(/^\//, '')
  const localPath = resolve(publicRoot, cleaned)
  if (!localPath.startsWith(`${publicRoot}${sep}`)) {
    errors.push(`${sourceFile}：${kind}路徑不可離開 public/（${rawPath}）`)
    return
  }
  if (!existsSync(localPath)) {
    errors.push(`${sourceFile}：找不到${kind}檔案 ${rawPath}`)
    return
  }
  const segments = relative(publicRoot, localPath).split(sep)
  let current = publicRoot
  for (const segment of segments) {
    const entries = readdirSync(current)
    if (!entries.includes(segment)) {
      errors.push(`${sourceFile}：${kind}路徑大小寫與實際檔案不一致（${rawPath}）`)
      return
    }
    current = join(current, segment)
  }
  if (!statSync(localPath).isFile()) {
    errors.push(`${sourceFile}：${kind}路徑不是檔案（${rawPath}）`)
  }
}

const yamlSchemas = [
  ['site.yaml', siteSchema],
  ['projects.yaml', projectsSchema],
  ['experience.yaml', experienceSchema],
  ['friends.yaml', friendsSchema],
  ['interests.yaml', interestsMetaSchema],
]

for (const [name, schema] of yamlSchemas) {
  const path = join(contentRoot, name)
  const relPath = relative(root, path)
  try {
    const parsed = parseYaml(readFileSync(path, 'utf8'))
    const result = schema.parse(parsed)
    if (name === 'site.yaml') {
      if (result.avatar) {
        checkPublicAsset(relPath, result.avatar, '頭像圖片')
      }
      if (result.backgroundImage) {
        checkPublicAsset(relPath, result.backgroundImage, '背景圖片')
      }
      for (const track of result.music) {
        checkPublicAsset(relPath, track.src, '音檔')
      }
    }
    if (name === 'projects.yaml') {
      for (const project of result) {
        if (project.image) {
          checkPublicAsset(relPath, project.image, '專案封面圖片')
        }
      }
    }
    if (name === 'friends.yaml') {
      for (const friend of result) {
        if (friend.avatar) {
          checkPublicAsset(relPath, friend.avatar, '友站頭像')
        }
      }
    }
  } catch (error) {
    errors.push(...formatZodIssues(relPath, error))
  }
}

function validateMarkdownCollection(dir, schema, getId, assetChecker) {
  if (!existsSync(dir)) return
  const seenIds = new Set()
  for (const name of readdirSync(dir).filter((file) => file.endsWith('.md')).sort()) {
    const path = join(dir, name)
    const relPath = relative(root, path)
    const source = readFileSync(path, 'utf8')
    const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
    if (!match) {
      errors.push(`${relPath}：缺少 YAML frontmatter`)
      continue
    }

    try {
      const data = schema.parse(parseYaml(match[1]))
      const id = getId(data, name.replace(/\.md$/, ''))
      if (seenIds.has(id)) {
        errors.push(`${relPath}：重複的 id/slug「${id}」`)
      }
      seenIds.add(id)

      assetChecker(relPath, data)

      const body = source.slice(match[0].length)
      for (const [, imagePath] of body.matchAll(/!\[[^\]]*\]\(([^\s)]+)(?:\s+[^)]*)?\)/g)) {
        checkPublicAsset(relPath, imagePath, '圖片')
      }
    } catch (error) {
      errors.push(...formatZodIssues(relPath, error))
    }
  }
}

validateMarkdownCollection(
  readingDir,
  bookFrontmatterSchema,
  (data, filename) => data.id ?? filename,
  (relPath, data) => {
    if (data.cover) {
      checkPublicAsset(relPath, data.cover, '書櫃封面')
    }
  },
)

validateMarkdownCollection(
  gameDir,
  gameFrontmatterSchema,
  (data, filename) => data.id ?? filename,
  (relPath, data) => {
    if (data.cover) {
      checkPublicAsset(relPath, data.cover, '遊戲封面')
    }
  },
)

validateMarkdownCollection(
  vtuberDir,
  vtuberFrontmatterSchema,
  (data, filename) => data.id ?? filename,
  (relPath, data) => {
    if (data.avatar) {
      checkPublicAsset(relPath, data.avatar, 'Vtuber 圖片')
    }
  },
)

validateMarkdownCollection(
  articlesDir,
  articleFrontmatterSchema,
  (data, filename) => data.slug ?? filename,
  (relPath, data) => {
    if (data.image) {
      checkPublicAsset(relPath, data.image, '封面圖片')
    }
  },
)

if (errors.length > 0) {
  console.error(`內容檢查失敗：\n- ${errors.join('\n- ')}`)
  process.exit(1)
}

console.log('YAML、文章 frontmatter、slug 與本機素材路徑檢查完成。')
