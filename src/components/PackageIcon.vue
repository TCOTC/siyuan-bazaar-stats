<script setup lang="ts">
import { ref } from 'vue'

defineProps<{ src?: string; name: string }>()
const failed = ref<string>()
</script>

<template>
  <img v-if="src && failed !== src" class="package-icon" :src="src" alt="" loading="lazy" decoding="async" @error="failed = src" />
  <span v-else class="package-icon placeholder" aria-hidden="true">{{ Array.from(name)[0]?.toUpperCase() }}</span>
</template>

<style scoped>
.package-icon {
  width: var(--icon-size, 36px);
  aspect-ratio: 1;
  flex: none;
  border-radius: 9px;
  object-fit: contain;
}

.placeholder {
  display: grid;
  place-items: center;
  background: var(--tint);
  color: var(--accent);
  font-weight: bold;
}
</style>
