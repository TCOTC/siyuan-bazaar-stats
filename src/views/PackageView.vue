<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import DistributionBars from '../components/DistributionBars.vue'
import PackageIcon from '../components/PackageIcon.vue'
import StarRating from '../components/StarRating.vue'
import TrendChart from '../components/TrendChart.vue'
import { GOLD, PURPLE, STAR_COLORS, TEAL } from '../lib/colors.ts'
import { formatAverage, formatDate, formatDateTime, formatNumber, githubRepoURL, TYPE_LABELS } from '../lib/format.ts'
import { ratingFromStats } from '../lib/rating.ts'
import type { PackageDetail } from '../lib/types.ts'
import { useStatistics } from '../composables/useStatistics.ts'

const props = defineProps<{ name: string }>()
const { data: detail, error, retry } = useStatistics<PackageDetail>(
  () => `packages/${encodeURIComponent(props.name)}.json`,
  '未找到该集市包的统计数据',
)

const rating = computed(() => detail.value && ratingFromStats(detail.value.current))
const times = computed(() => detail.value?.history.map(point => point.t) ?? [])
const latest = computed(() => times.value.at(-1))
const ratingHistory = computed(() => detail.value?.history.filter(point => point.a !== undefined) ?? [])
const ratingTimes = computed(() => ratingHistory.value.map(point => point.t))
const distributionSeries = computed(() => STAR_COLORS.map((color, index) => ({
  label: `${index + 1} 星`,
  color,
  values: ratingHistory.value.map(point => point.x?.[index] ?? 0),
})))
</script>

<template>
  <div class="detail-bar">
    <RouterLink to="/">← 返回列表</RouterLink>
    <span v-if="latest">最近快照 {{ formatDateTime(latest) }}</span>
  </div>
  <div v-if="error" class="notice" role="alert">
    {{ error }}
    <button type="button" class="text-action" @click="retry">重试</button>
  </div>
  <p v-else-if="!detail" class="notice" role="status">正在加载 {{ name }}…</p>
  <template v-else>
    <header class="package-heading">
      <PackageIcon :src="detail.iconURL" :name="detail.displayName" />
      <div>
        <h1>{{ detail.displayName }}</h1>
        <p class="meta">
          {{ detail.type ? TYPE_LABELS[detail.type] : '集市包' }}
          <template v-if="detail.name !== detail.displayName"> · {{ detail.name }}</template>
          · {{ detail.author || '未知作者' }}
          <template v-if="detail.updatedAt"> · {{ formatDate(detail.updatedAt) }} 更新</template>
        </p>
      </div>
      <a v-if="detail.repo" class="repo" :href="githubRepoURL(detail.repo)" target="_blank" rel="noreferrer">{{ detail.repo }} ↗</a>
      <p v-if="detail.description" class="description">{{ detail.description }}</p>
    </header>
    <div class="overview">
      <section class="surface ratings">
        <h2>评分分布</h2>
        <template v-if="rating">
          <div class="score">
            <strong>{{ formatAverage(rating.average) }}</strong>
            <div>
              <StarRating :value="rating.average" :size="18" />
              <p>{{ formatNumber(rating.count) }} 人评分</p>
            </div>
          </div>
          <DistributionBars :distribution="rating.distribution" />
        </template>
        <p v-else class="notice">暂无公开评分</p>
      </section>
      <TrendChart
        title="下载量"
        :total="formatNumber(detail.current.d)"
        :times="times"
        :series="[{ label: '下载量', color: TEAL, values: detail.history.map(point => point.d) }]"
        :format-y="formatNumber"
      />
    </div>
    <template v-if="ratingTimes.length >= 2">
      <div class="rating-charts">
        <TrendChart
          title="平均分"
          :times="ratingTimes"
          :series="[{ label: '平均分', color: GOLD, values: ratingHistory.map(point => point.a ?? 0) }]"
          :format-y="value => value.toFixed(1)"
          :y-max="5"
        />
        <TrendChart
          title="评分人数"
          :times="ratingTimes"
          :series="[{ label: '评分人数', color: PURPLE, values: ratingHistory.map(point => point.c ?? 0) }]"
          :format-y="formatNumber"
        />
      </div>
      <TrendChart title="评分分布趋势" stacked :times="ratingTimes" :series="distributionSeries" :format-y="formatNumber" />
    </template>
    <p v-else-if="rating" class="notice">历史数据不足，暂无法展示评分趋势</p>
  </template>
</template>

<style scoped>
.detail-bar, .package-heading, .score {
  display: flex;
  align-items: center;
  gap: 16px;
}

.detail-bar {
  padding: 22px 0;
  justify-content: space-between;
  color: var(--muted);
  font-size: .8125rem;
}

.detail-bar a { padding-block: 6px; }

.package-heading {
  --icon-size: 58px;
  flex-wrap: wrap;
  margin-bottom: 24px;
  overflow-wrap: anywhere;
}

.package-heading > div { flex: 1; min-width: 0; }

h1 {
  font-size: clamp(1.25rem, 3vw, 1.75rem);
  margin-bottom: 5px;
}

.meta, .score p {
  color: var(--muted);
  font-size: .875rem;
}

.repo {
  max-width: 42%;
  font-size: .875rem;
  color: var(--accent);
}

a.repo:hover { text-decoration: underline; }

.description {
  flex-basis: 100%;
  line-height: 1.75;
  color: var(--secondary);
}

.overview, .rating-charts {
  display: grid;
  gap: 20px;
  margin-bottom: 20px;
}

.overview { grid-template-columns: minmax(280px, 30%) minmax(0, 1fr); }
.rating-charts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.ratings { padding: 24px; }
.score { margin: 20px 0 24px; }
.score strong { font-size: 2.5rem; line-height: 1.2; }

@media (max-width: 840px) {
  .overview, .rating-charts { grid-template-columns: minmax(0, 1fr); gap: 14px; margin-bottom: 14px; }
  .ratings { padding: 18px; }
  .score { margin: 12px 0; }
  .repo { flex-basis: 100%; max-width: 100%; }
  .package-heading { --icon-size: 46px; gap: 10px; margin-bottom: 16px; }
  .detail-bar { padding-block: 12px; font-size: .75rem; }
  .meta { font-size: .8125rem; }
}
</style>
