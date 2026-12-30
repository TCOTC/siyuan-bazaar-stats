import type { PackageType, SummaryPackage } from './types.ts'

export const columns = {
  name: '集市包',
  rating: '平均分',
  count: '评分人数',
  downloads: '下载量',
  delta: '24h 下载增量',
  updated: '更新时间',
}

export type SortKey = keyof typeof columns
export type SortOrder = 'ascending' | 'descending'

export type ListFilters = {
  query: string
  type: PackageType | 'all'
  ratedOnly: boolean
}

const names = new Intl.Collator('zh-CN', { numeric: true, sensitivity: 'base' })

export function listPackages(packages: SummaryPackage[], filters: ListFilters, key: SortKey, order: SortOrder) {
  const keyword = filters.query.trim().toLowerCase()
  const direction = order === 'ascending' ? 1 : -1

  return packages.filter((pkg) => {
    if (filters.type !== 'all' && pkg.type !== filters.type) return false
    if (filters.ratedOnly && !pkg.rating) return false
    return !keyword || [pkg.name, pkg.displayName, pkg.author, pkg.repo].some(value => value.toLowerCase().includes(keyword))
  }).sort((a, b) => {
    switch (key) {
      case 'name':
        return direction * names.compare(a.displayName, b.displayName)
      case 'rating':
      case 'count': {
        if (!a.rating || !b.rating) return Number(!!b.rating) - Number(!!a.rating)
        const score = a.rating.average - b.rating.average
        const count = a.rating.count - b.rating.count
        return direction * (key === 'rating' ? score || count : count || score)
      }
      case 'downloads':
        return direction * (a.downloads - b.downloads)
      case 'delta':
        return direction * (a.downloadDelta24h - b.downloadDelta24h)
      case 'updated':
        if (!a.updatedAt || !b.updatedAt) return Number(!!b.updatedAt) - Number(!!a.updatedAt) || b.downloads - a.downloads
        return direction * (a.updatedAt - b.updatedAt) || b.downloads - a.downloads
    }
  })
}
