<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import PackageTable from './PackageTable.vue'
import { formatNumber, TYPE_LABELS } from '../lib/format.ts'
import { columns, listPackages, type ListFilters, type SortKey, type SortOrder } from '../lib/package-list.ts'
import { PACKAGE_TYPES, type SummaryPackage } from '../lib/types.ts'

const props = defineProps<{ packages: SummaryPackage[] }>()
const filters = reactive<ListFilters>({ query: '', type: 'all', ratedOnly: false })
const categories = computed(() => [
  { type: 'all' as const, label: '全部', count: props.packages.length },
  ...PACKAGE_TYPES.map(type => ({
    type,
    label: TYPE_LABELS[type],
    count: props.packages.filter(pkg => pkg.type === type).length,
  })),
])

const sortKey = ref<SortKey>('updated')
const order = ref<SortOrder>('descending')
const results = computed(() => listPackages(props.packages, filters, sortKey.value, order.value))

function sort(key: SortKey) {
  if (key === sortKey.value) {
    order.value = order.value === 'ascending' ? 'descending' : 'ascending'
  } else {
    sortKey.value = key
    order.value = key === 'name' ? 'ascending' : 'descending'
  }
}

function reset() {
  filters.type = 'all'
  filters.query = ''
  filters.ratedOnly = false
}
</script>

<template>
  <section class="surface" aria-label="集市包列表">
    <div class="toolbar">
      <div class="categories" role="group" aria-label="包类型">
        <button
          v-for="category in categories" :key="category.type" type="button"
          :aria-pressed="filters.type === category.type"
          @click="filters.type = category.type"
        >
          {{ category.label }}<span>{{ category.count }}</span>
        </button>
      </div>
      <label class="search">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <circle cx="10" cy="10" r="7" /><path d="m15.5 15.5 5 5" />
        </svg>
        <input v-model="filters.query" type="search" aria-label="搜索名称、作者或仓库" placeholder="搜索名称、作者或仓库" />
      </label>
      <label class="check">
        <input v-model="filters.ratedOnly" type="checkbox" />仅看有评分
      </label>
      <div class="mobile-sort">
        <select :value="sortKey" aria-label="排序依据" @change="sort(($event.target as HTMLSelectElement).value as SortKey)">
          <option v-for="(label, key) in columns" :key="key" :value="key">{{ key === 'name' ? '名称' : label }}</option>
        </select>
        <button class="icon-button" type="button" :aria-label="order === 'ascending' ? '切换为降序' : '切换为升序'" @click="sort(sortKey)">
          {{ order === 'ascending' ? '↑' : '↓' }}
        </button>
      </div>
    </div>
    <p class="sr-only" role="status">共 {{ results.length }} 个包，按{{ columns[sortKey] }}{{ order === 'ascending' ? '升序' : '降序' }}</p>
    <PackageTable v-if="results.length" :packages="results" :sort-key="sortKey" :order="order" @sort="sort" />
    <div v-else class="notice">
      <p>没有符合条件的集市包</p>
      <button type="button" class="text-action" @click="reset">清除筛选</button>
    </div>
    <p v-if="results.length" class="result-count">共 {{ formatNumber(results.length) }} 个包</p>
  </section>
</template>

<style scoped>
.toolbar, .categories, .categories button, .search, .check {
  display: flex;
  align-items: center;
}

.toolbar {
  padding-inline: 24px;
  gap: 18px;
  font-size: .875rem;
}

.categories {
  margin-right: auto;
  gap: clamp(16px, 2vw, 30px);
  color: var(--secondary);
}

.categories button {
  gap: 6px;
  height: 68px;
  border-block: 3px solid transparent;
  white-space: nowrap;
}

.categories span {
  font-size: .75rem;
  color: var(--muted);
}

.categories button[aria-pressed="true"] {
  border-bottom-color: var(--accent);
}

.categories button:hover, .categories button[aria-pressed="true"], .categories button[aria-pressed="true"] span {
  color: var(--accent);
}

.search {
  position: relative;
  width: clamp(210px, 22vw, 286px);
}

.search svg {
  position: absolute;
  left: 12px;
  color: var(--muted);
  pointer-events: none;
}

.search input, select {
  min-width: 0;
  height: 38px;
  background: var(--surface);
  border-radius: 8px;
  border: 1px solid var(--border);
  padding: 0 10px;
}

.search input {
  width: 100%;
  padding-left: 38px;
}

.search input::placeholder { color: var(--muted); }

.check {
  white-space: nowrap;
  gap: 7px;
  min-height: 38px;
  cursor: pointer;
  color: var(--secondary);
}

.check input {
  margin: 0;
  width: 16px;
  height: 16px;
  accent-color: var(--accent);
}

.mobile-sort { display: none; }

.result-count {
  border-top: 1px solid var(--line);
  padding: 14px 20px;
  text-align: center;
  color: var(--muted);
  font-size: .875rem;
}

@media (max-width: 1020px) {
  .toolbar { flex-wrap: wrap; gap: 12px 18px; padding: 0 16px 14px; }
  .categories { width: 100%; justify-content: space-between; border-bottom: 1px solid var(--line); }
  .categories button { height: 48px; }
  .search { flex: 1; }
}

@media (max-width: 840px) {
  .mobile-sort { display: flex; gap: 6px; }
  .mobile-sort button { font-size: 1.125rem; }
}

@media (max-width: 600px) {
  .toolbar { padding: 0 12px 10px; gap: 10px; }
  .categories { gap: 0; }
  .categories span { display: none; }
  .categories button { min-width: 36px; height: 44px; justify-content: center; }
  .search { flex-basis: 100%; }
  .search input { font-size: 1rem; height: 42px; }
  .check { margin-right: auto; }
  .mobile-sort select { max-width: 33vw; padding-inline: 4px; }
}
</style>
