<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { RouterLink } from 'vue-router'
import { usePackageRows } from '../composables/usePackageRows.ts'
import { formatAverage, formatDate, formatDelta, formatNumber, githubRepoURL, TYPE_LABELS } from '../lib/format.ts'
import { columns, type SortKey, type SortOrder } from '../lib/package-list.ts'
import type { SummaryPackage } from '../lib/types.ts'
import PackageIcon from './PackageIcon.vue'
import Sparkline from './Sparkline.vue'

const props = defineProps<{
  packages: SummaryPackage[]
  sortKey: SortKey
  order: SortOrder
}>()

defineEmits<{ sort: [key: SortKey] }>()

const body = useTemplateRef('body')
const { rows, measureRow } = usePackageRows(body, () => props.packages)
</script>

<template>
  <table :aria-rowcount="packages.length + 1">
    <caption class="sr-only">集市包评分与下载量</caption>
    <thead>
      <tr aria-rowindex="1">
        <th class="index" scope="col">#</th>
        <th v-for="(label, key) in columns" :key="key" :class="key" scope="col" :aria-sort="key === sortKey ? order : undefined">
          <button type="button" aria-description="点击排序" @click="$emit('sort', key)">
            {{ label }}
            <svg width="12" height="16" viewBox="0 0 12 16" fill="currentColor" aria-hidden="true">
              <path class="asc" d="M2 6 6 1.5 10 6Z" />
              <path class="desc" d="M2 10 6 14.5 10 10Z" />
            </svg>
          </button>
        </th>
        <th class="trend" scope="col">下载趋势</th>
      </tr>
    </thead>
    <tbody ref="body">
      <tr v-if="rows.before > 0" class="spacer" aria-hidden="true" :style="{ height: rows.before + 'px' }" />
      <tr
        v-for="{ pkg, index } in rows.entries" :key="pkg.name"
        :ref="measureRow" :data-index="index" :aria-rowindex="index + 2" class="package-row"
      >
        <td class="index">{{ index + 1 }}</td>
        <th class="name" scope="row">
          <div class="identity">
            <PackageIcon :src="pkg.iconURL" :name="pkg.displayName" />
            <div class="identity-text">
              <RouterLink class="package-name" :title="pkg.displayName" :to="{ name: 'package', params: { name: pkg.name } }">{{ pkg.displayName }}</RouterLink>
              <div class="metadata">
                <span>{{ pkg.type ? TYPE_LABELS[pkg.type] : '集市包' }}</span>
                <a v-if="pkg.repo" :href="githubRepoURL(pkg.repo)" :title="pkg.repo" target="_blank" rel="noreferrer">{{ pkg.repo }}</a>
                <span v-else>{{ pkg.name }}</span>
              </div>
            </div>
          </div>
        </th>
        <td class="rating">
          <template v-if="pkg.rating">
            <span class="star" aria-hidden="true">★</span>{{ formatAverage(pkg.rating.average) }}
            <Sparkline v-if="pkg.sparklineAverage.some(value => value !== pkg.rating?.average)" :values="pkg.sparklineAverage" :max-score="5" />
          </template>
          <span v-else class="muted">暂无评分</span>
        </td>
        <td class="count">
          <template v-if="pkg.rating">
            {{ formatNumber(pkg.rating.count) }}<span class="unit"> 人</span>
            <small v-if="pkg.ratingCountDelta24h" :class="pkg.ratingCountDelta24h > 0 ? 'up' : 'down'" title="近 24 小时评分人数变化">{{ formatDelta(pkg.ratingCountDelta24h) }}</small>
          </template>
          <span v-else class="muted">—</span>
        </td>
        <td class="downloads"><span class="unit">下载 </span>{{ formatNumber(pkg.downloads) }}</td>
        <td class="delta" :class="{ up: pkg.downloadDelta24h > 0, down: pkg.downloadDelta24h < 0 }">
          <span class="unit">24h </span>{{ formatDelta(pkg.downloadDelta24h) }}
        </td>
        <td class="updated">{{ pkg.updatedAt ? formatDate(pkg.updatedAt) : '—' }}</td>
        <td class="trend" :class="{ down: pkg.downloadDelta24h < 0 }">
          <Sparkline v-if="pkg.sparklineDownloads.length > 1" :values="pkg.sparklineDownloads" />
          <span v-else class="muted">—</span>
        </td>
      </tr>
      <tr v-if="rows.after > 0" class="spacer" aria-hidden="true" :style="{ height: rows.after + 'px' }" />
    </tbody>
  </table>
</template>

<style scoped>
table {
  width: 100%;
  table-layout: fixed;
  border-spacing: 0;
  text-align: right;
  font-size: .9375rem;
}

th, td {
  padding: 0 12px;
  border-top: 1px solid var(--line);
  font-weight: normal;
}

thead {
  position: sticky;
  top: 0;
  z-index: 1;
  white-space: nowrap;
  background: var(--subtle);
  color: var(--secondary);
  font-size: .8125rem;
  box-shadow: 0 1px var(--line);
}

thead button {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 5px;
  width: 100%;
  height: 43px;
}

thead svg { flex-shrink: 0; color: var(--muted); opacity: .55; }
thead button:hover, [aria-sort], [aria-sort] svg { color: var(--accent); opacity: 1; }
[aria-sort="ascending"] .desc, [aria-sort="descending"] .asc { opacity: .2; }

.index { width: 5%; text-align: center; color: var(--muted); font-size: .8125rem; }
.name { text-align: left; padding-left: 0; }
.name button { justify-content: flex-start; }
thead .rating, thead .count, thead .downloads { width: 10%; }
thead .delta { width: 8rem; }
thead .updated { width: 13%; }
thead .trend { width: 13%; }
.trend { text-align: center; }

tbody { overflow-anchor: none; }
.package-row:hover, .package-row:focus-within { background: var(--subtle); }
tbody .updated { color: var(--secondary); font-size: .875rem; }
tbody .downloads { font-weight: bold; }
tbody .delta { color: var(--muted); }
tbody .trend, .up, tbody .delta.up { color: var(--accent); }
.down, tbody .delta.down, tbody .trend.down { color: var(--negative); }

.identity, .metadata {
  display: flex;
  align-items: center;
  gap: 12px;
}

.identity {
  padding-block: 12px;
}

.identity-text {
  min-width: 0;
}

.package-name, .metadata > * {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.package-name {
  display: block;
  font-weight: bold;
  font-size: 1rem;
}

.metadata {
  margin-top: 2px;
  gap: 7px;
  font-size: .78125rem;
  color: var(--muted);
}

.metadata > :first-child { flex: none; }
.metadata > :first-child::after { content: "·"; margin-left: 7px; }
.metadata a:hover { text-decoration: underline; }

.star { color: var(--gold); margin-right: 5px; }
tbody .rating svg { height: 12px; width: 52px; margin: 3px 0 0 auto; color: var(--gold); }
.count small { display: block; }
.muted { color: var(--muted); font-size: .8125rem; }
.unit { display: none; }

@media (max-width: 1080px) {
  th, td { padding-inline: 6px; }
  thead .count, thead .rating { width: 11%; }
}

@media (max-width: 840px) {
  table, tbody, .spacer { display: block; }
  thead, .index { display: none; }
  th, td { padding: 0; border: 0; }
  .package-row {
    display: grid;
    grid-template-columns: auto auto minmax(0, 1fr) auto auto;
    grid-template-areas: "name name name name name" "rating count trend downloads delta";
    align-items: center;
    text-align: left;
    gap: 9px 12px;
    border-top: 1px solid var(--line);
    padding: 14px 16px;
    font-size: .875rem;
  }
  .name { grid-area: name; min-width: 0; }
  .identity { padding: 0; gap: 10px; }
  .identity-text { flex: 1; }
  .package-name { margin-right: 5.6rem; white-space: normal; overflow-wrap: anywhere; }
  .updated { grid-area: name; align-self: start; justify-self: end; }
  .rating { grid-area: rating; white-space: nowrap; }
  .count { grid-area: count; white-space: nowrap; }
  .downloads { grid-area: downloads; white-space: nowrap; }
  .delta { grid-area: delta; white-space: nowrap; text-align: right; }
  .trend { grid-area: trend; min-width: 0; }
  tbody .rating svg { display: none; }
  .count small { display: inline; margin-left: 3px; }
  .unit { display: inline; color: var(--muted); font-size: .75rem; font-weight: normal; }
  .count .muted { display: none; }
  .metadata { padding-right: 4px; }
}

@media (max-width: 600px) {
  .package-row { padding: 12px; column-gap: 7px; font-size: .8125rem; }
  .package-name { font-size: .9375rem; margin-right: 4.7rem; }
  tbody .updated { font-size: .75rem; color: var(--muted); }
  .trend svg { width: min(100%, 60px); height: 20px; }
}

@media (max-width: 400px) {
  .star { margin-right: 2px; }
  .package-row { column-gap: 5px; }
}
</style>
