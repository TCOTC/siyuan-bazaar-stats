<script setup lang="ts">
import { computed, ref } from 'vue'
import { readTheme, toggleTheme } from '../lib/theme.ts'

const mode = ref(readTheme())
const label = computed(() => mode.value === 'dark' ? '切换到浅色' : '切换到深色')
</script>

<template>
  <button type="button" class="icon-button" :aria-label="label" :title="label" @click="mode = toggleTheme()">
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path v-if="mode === 'light'" d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z" />
      <g v-else>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
      </g>
    </svg>
  </button>
</template>
