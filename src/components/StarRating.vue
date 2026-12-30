<script setup lang="ts">
defineProps<{ value: number; size: number }>()
</script>

<template>
  <span aria-hidden="true" class="stars" :style="{ fontSize: size + 'px' }">
    ★★★★★<span :style="{ width: value / 5 * 100 + '%' }">★★★★★</span>
  </span>
</template>

<style scoped>
.stars {
  display: inline-block;
  position: relative;
  line-height: 1;
  color: var(--border);
}

.stars span {
  position: absolute;
  inset: 0;
  color: var(--gold);
  overflow: hidden;
}
</style>
