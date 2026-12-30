<script setup lang="ts">
import { computed } from 'vue'
import { formatNumber } from '../lib/format.ts'
import type { RatingDistribution } from '../lib/types.ts'

const props = defineProps<{ distribution: RatingDistribution }>()
const total = computed(() => props.distribution.reduce((sum, value) => sum + value, 0))
</script>

<template>
  <dl class="distribution">
    <div v-for="star in [5, 4, 3, 2, 1]" :key="star" class="bar">
      <dt>{{ star }} 星</dt>
      <dd>
        <span class="track"><span :style="{ width: (distribution[star - 1] / total * 100) + '%' }" /></span>
        {{ formatNumber(distribution[star - 1]) }}
      </dd>
    </div>
  </dl>
</template>

<style scoped>
.distribution {
  display: grid;
  gap: 12px;
  color: var(--secondary);
  font-size: .875rem;
}

.bar, dd {
  display: grid;
  grid-template-columns: 2.5rem 1fr;
  align-items: center;
}

dd {
  grid-template-columns: 1fr 2.5rem;
  text-align: right;
}

.track, .track span {
  display: block;
  height: 8px;
  border-radius: 4px;
  background: var(--line);
}

.track span { background: var(--gold); }
</style>
