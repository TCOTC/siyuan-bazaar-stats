<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import type { Chart, Options, SeriesOptionsType } from 'highcharts'
import Highcharts from '../lib/highcharts.ts'

export type ChartSeries = {
  label: string
  color: string
  values: number[]
}

const props = defineProps<{
  title: string
  total?: string
  times: number[]
  series: ChartSeries[]
  stacked?: boolean
  yMax?: number
  formatY?: (value: number) => string
}>()

const el = ref<HTMLElement>()
let chart: Chart | undefined

function seriesOptions(): SeriesOptionsType[] {
  return props.series.map((item) => ({
    type: props.stacked ? 'area' : 'line',
    name: item.label,
    color: item.color,
    data: item.values.map((value, index) => [props.times[index]! * 1000, value]),
  }))
}

function buildOptions(): Options {
  const style = getComputedStyle(document.documentElement)
  const fg = style.getPropertyValue('--fg')
  const muted = style.getPropertyValue('--muted')
  const grid = style.getPropertyValue('--line')
  const formatY = props.formatY
  return {
    chart: {
      zooming: { type: 'x' },
      height: 248,
    },
    accessibility: { description: props.title },
    legend: {
      enabled: props.series.length > 1,
      itemStyle: { color: fg, fontWeight: 'normal' },
      itemHoverStyle: { color: fg },
    },
    xAxis: {
      type: 'datetime',
      lineColor: grid,
      tickColor: grid,
      labels: { style: { color: muted } },
      crosshair: true,
    },
    yAxis: {
      title: { text: undefined },
      max: props.yMax,
      tickInterval: props.yMax === undefined ? undefined : 1,
      endOnTick: props.yMax === undefined,
      min: props.yMax === undefined ? undefined : 0,
      gridLineColor: grid,
      allowDecimals: props.yMax !== undefined,
      labels: {
        style: { color: muted },
        formatter() {
          const value = typeof this.value === 'number' ? this.value : Number(this.value)
          return formatY?.(value) ?? String(this.value)
        },
      },
    },
    tooltip: {
      shared: true,
    },
    plotOptions: {
      area: {
        stacking: 'normal',
        lineWidth: 0,
        marker: { enabled: false },
        fillOpacity: 0.85,
      },
      line: {
        lineWidth: 2.5,
        marker: { enabled: false },
      },
    },
    series: seriesOptions(),
  }
}

function render() {
  if (!el.value || props.times.length < 2) {
    chart?.destroy()
    chart = undefined
    return
  }
  if (chart) {
    chart.update(buildOptions(), true, true)
    return
  }
  chart = Highcharts.chart(el.value, buildOptions())
}

onMounted(() => {
  render()
  window.addEventListener('themechange', render)
})

onUnmounted(() => {
  window.removeEventListener('themechange', render)
  chart?.destroy()
  chart = undefined
})

watch(
  () => [props.times, props.series, props.stacked, props.yMax] as const,
  () => nextTick(render),
  { deep: true },
)
</script>

<template>
  <section class="surface chart-card">
    <h2>{{ title }} <strong v-if="total">{{ total }}</strong></h2>
    <p v-if="times.length < 2" class="notice">历史数据不足，暂无法展示趋势</p>
    <div v-show="times.length >= 2" ref="el" class="chart-host" />
  </section>
</template>
<style scoped>
.chart-card { min-width: 0; padding: 22px; }
.chart-host { min-height: 248px; }
h2 {
  display: flex;
  gap: 14px;
  align-items: center;
  margin-bottom: 16px;
}

strong { color: var(--accent); font-size: 1.5rem; }

@media (max-width: 600px) {
  .chart-card { padding: 16px 8px; }
  h2 { padding-left: 8px; }
}
</style>
