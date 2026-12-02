import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { ArticleCard } from '../../components/content/ArticleCard'
import { PageHeading } from '../../components/content/PageHeading'
import {
  SegmentedFilter,
  type SegmentedFilterItem,
} from '../../components/ui/SegmentedFilter'
import { articles, site } from '../../lib/content'

export const Route = createFileRoute('/articles/')({
  head: () => ({
    meta: [
      { title: `文章｜${site.name}` },
      { name: 'description', content: `${site.name} 的學習筆記、心得與想法。` },
    ],
  }),
  component: ArticlesPage,
})

function ArticlesPage() {
  const [selectedTag, setSelectedTag] = useState<string | null>(null)

  const tagCounts = new Map<string, number>()
  for (const article of articles) {
    for (const tag of new Set(article.tags)) {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1)
    }
  }

  const allTags = Array.from(tagCounts.keys()).sort((a, b) =>
    a.localeCompare(b, 'zh-Hant'),
  )

  const filterItems: SegmentedFilterItem[] =
    allTags.length > 0
      ? [
          {
            value: null,
            label: '全部',
            count: articles.length,
            ariaLabel: `全部文章（${articles.length} 篇）`,
          },
          ...allTags.map((tag) => {
            const count = tagCounts.get(tag) ?? 0
            return {
              value: tag,
              label: tag,
              count,
              ariaLabel: `${tag}（${count} 篇）`,
            }
          }),
        ]
      : []

  const visibleArticles = selectedTag
    ? articles.filter((article) => article.tags.includes(selectedTag))
    : articles

  return (
    <div className="content-page">
      <PageHeading
        enTitle="blog"
        title="文章"
        description="各種小小的感觸，可能包含書評、異想天開、追V心得等。"
      />
      {filterItems.length > 0 && (
        <SegmentedFilter
          items={filterItems}
          value={selectedTag}
          onChange={setSelectedTag}
          layoutId="articles-tag-filter"
          ariaLabel="依標籤篩選文章"
        />
      )}
      {visibleArticles.length > 0 ? (
        <div className="article-list">
          {visibleArticles.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      ) : (
        <p className="empty-state">目前沒有符合此標籤的文章。</p>
      )}
    </div>
  )
}
