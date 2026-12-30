<script setup lang="ts">
import { computed, useId } from 'vue'

const props = defineProps<{ values: number[]; maxScore?: number }>()
const gradient = useId()
const points = computed(() => {
  const low = props.maxScore ? 0 : Math.min(...props.values)
  const span = (props.maxScore ?? Math.max(...props.values)) - low
  return props.values.map((value, index) => {
    const x = index * 96 / (props.values.length - 1)
    const y = span ? 25 - (value - low) / span * 22 : 14
    return `${x.toFixed(1)},${y.toFixed(1)}`
  }).join(' ')
})
</script>

<template>
  <svg v-if="values.length > 1" viewBox="0 0 96 28" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient :id="gradient" x2="0" y2="1">
        <stop stop-color="currentColor" stop-opacity=".19" />
        <stop offset="1" stop-color="currentColor" stop-opacity="0" />
      </linearGradient>
    </defs>
    <polygon :points="`0,28 ${points} 96,28`" :fill="`url(#${gradient})`" />
    <polyline :points="points" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
  </svg>
</template>

<style scoped>
svg {
  display: block;
  width: min(100%, 98px);
  height: 28px;
  margin-inline: auto;
}
</style>
