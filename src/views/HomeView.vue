<script setup lang="ts">
import { computed } from 'vue'
import PackageCatalog from '../components/PackageCatalog.vue'
import { formatDateTime, formatNumber } from '../lib/format.ts'
import type { SiteSummary } from '../lib/types.ts'
import { useStatistics } from '../composables/useStatistics.ts'

const { data: summary, error, retry } = useStatistics<SiteSummary>(() => 'summary.json', '未找到集市统计数据')

const metrics = computed(() => {
  const totals = summary.value?.totals
  if (!totals) return []
  return [
    { label: '集市包', value: totals.packages, icon: 'M12 2 3 7v10l9 5 9-5V7Zm0 20V12l9-5m-9 5L3 7m4.5-2.5 9 5', color: 'var(--accent)' },
    { label: '已获评分', value: totals.rated, icon: 'm12 2 3.1 6.4 7 1-5.1 5 1.2 7L12 18l-6.2 3.4 1.2-7-5.1-5 7-1Z', color: 'var(--gold)' },
    { label: '评分人次', value: totals.ratings, icon: 'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M8.5 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8M16 3a4 4 0 0 1 0 8m1 3a5 5 0 0 1 5 5v2', color: '#8770cd' },
    { label: '总下载量', value: totals.downloads, icon: 'M12 3v12m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4', color: '#4387d5' },
  ]
})
</script>

<template>
  <div v-if="error" role="alert" class="notice">
    {{ error }}
    <button class="text-action" type="button" @click="retry">重试</button>
  </div>
  <p v-else-if="!summary" role="status" class="notice">正在加载集市数据…</p>
  <template v-else>
    <div class="overview-heading">
      <h1>集市概览</h1>
      <span class="timestamp">索引更新于 {{ formatDateTime(summary.publishedAt) }}</span>
    </div>
    <dl class="surface metrics">
      <div v-for="metric in metrics" :key="metric.label" class="metric" :style="{ '--color': metric.color }">
        <dt>
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
            <path :d="metric.icon" />
          </svg>
          {{ metric.label }}
        </dt>
        <dd>{{ formatNumber(metric.value) }}</dd>
      </div>
    </dl>
    <PackageCatalog :packages="summary.packages" />
  </template>
</template>

<style scoped>
.overview-heading, .timestamp {
  display: flex;
  align-items: center;
}

.overview-heading {
  justify-content: space-between;
  padding-block: 26px 14px;
}

.timestamp {
  font-size: .8125rem;
  color: var(--muted);
  gap: 7px;
}

.timestamp::before {
  content: "";
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent);
}

.metrics {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  padding-block: 22px;
  margin-bottom: 24px;
}

.metric {
  position: relative;
  padding-inline: clamp(24px, 3vw, 48px) 10px;
}

.metric + .metric { border-left: 1px solid var(--line); }

dt {
  color: var(--secondary);
  font-size: .875rem;
}

dt svg {
  width: 44px;
  padding: 10px;
  border-radius: 12px;
  color: var(--color);
  background: color-mix(in srgb, var(--color) 11%, transparent);
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
}

dd {
  font: bold clamp(1.5rem, 2.25vw, 2rem)/1.2 "Segoe UI", system-ui, sans-serif;
  font-variant-numeric: tabular-nums;
  letter-spacing: -.025em;
  margin-top: 3px;
}

@media (min-width: 960px) {
  dt, dd { padding-left: 60px; }
  dt svg { margin-left: -60px; }
}

@media (max-width: 959px) {
  dt { display: flex; align-items: center; gap: 7px; }
  dt svg { position: static; transform: none; width: 18px; padding: 0; background: transparent; }
}

@media (max-width: 720px) {
  .metrics { grid-template-columns: repeat(2, 1fr); padding-block: 12px; row-gap: 10px; margin-bottom: 12px; }
  .metric { padding-inline: 18px 4px; }
  .metric:nth-child(odd) { border-left: 0; }
  .overview-heading { padding-block: 12px 8px; flex-wrap: wrap; gap: 4px; }
  .timestamp { font-size: .75rem; }
  h1 { font-size: 1rem; }
  dt { font-size: .8125rem; }
  dd { font-size: 1.375rem; }
}
</style>
