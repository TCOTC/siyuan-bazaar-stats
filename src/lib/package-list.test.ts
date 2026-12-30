import { describe, expect, it } from 'vitest'
import { listPackages, type ListFilters, type SortKey, type SortOrder } from './package-list.ts'
import type { SummaryPackage } from './types.ts'

const defaults: ListFilters = { query: '', type: 'all', ratedOnly: false }
const base: SummaryPackage = {
  name: 'plain',
  displayName: '工具 10',
  type: 'plugins',
  repo: 'owner/plain',
  author: 'Alice',
  description: '',
  downloads: 100,
  downloadDelta24h: -1,
  ratingCountDelta24h: 0,
  sparklineDownloads: [],
  sparklineAverage: [],
  updatedAt: 0,
}

function rated(name: string, count: number): SummaryPackage {
  return {
    ...base,
    name,
    displayName: name,
    updatedAt: 100,
    downloads: count,
    downloadDelta24h: count,
    rating: { average: 5, count, distribution: [0, 0, 0, 0, count] },
  }
}

const packages: SummaryPackage[] = [
  base,
  rated('工具 2', 2),
  { ...rated('工具 1', 8), type: 'themes', author: 'Bob', repo: 'owner/blue' },
]

function names(key: SortKey, order: SortOrder = 'descending', filters: Partial<ListFilters> = {}) {
  return listPackages(packages, { ...defaults, ...filters }, key, order).map(pkg => pkg.name)
}

describe('集市包列表', () => {
  it('类型、评分和搜索条件同时生效', () => {
    expect(names('rating', 'descending', { query: '  ALICE ', type: 'plugins', ratedOnly: true })).toEqual(['工具 2'])
    expect(names('name', 'ascending', { query: 'blue' })).toEqual(['工具 1'])
    expect(names('name', 'ascending', { query: '工具', type: 'widgets' })).toEqual([])
  })

  it('名称按自然顺序排列', () => {
    expect(names('name', 'ascending')).toEqual(['工具 1', '工具 2', 'plain'])
  })

  it('更新时间相同按下载量排序，缺失的时间始终置后', () => {
    expect(names('updated')).toEqual(['工具 1', '工具 2', 'plain'])
    expect(names('updated', 'ascending')).toEqual(['工具 1', '工具 2', 'plain'])
  })

  it('优先比较评分人数，升降序均将暂无评分的包放在末尾', () => {
    expect(names('rating')).toEqual(['工具 1', '工具 2', 'plain'])
    expect(names('count', 'ascending')).toEqual(['工具 2', '工具 1', 'plain'])
  })

  it('区分累计下载量和带符号的下载增量', () => {
    expect(names('downloads')).toEqual(['plain', '工具 1', '工具 2'])
    expect(names('delta', 'ascending')).toEqual(['plain', '工具 2', '工具 1'])
    expect(packages.map(pkg => pkg.name)).toEqual(['plain', '工具 2', '工具 1'])
  })
})
