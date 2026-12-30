<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import ThemeToggle from './components/ThemeToggle.vue'
import { BAZAAR_INDEX_URL, DATA_LICENSE_URL, SITE_REPO_URL } from './lib/constants.ts'
</script>

<template>
  <header class="site-header">
    <div class="container site-bar">
      <RouterLink class="brand" to="/">
        <img src="/favicon.svg?v=2" width="34" height="34" alt="" />
        思源集市统计
      </RouterLink>
      <a class="source" :href="SITE_REPO_URL" target="_blank" rel="noreferrer" aria-label="GitHub 仓库">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 .5a11.8 11.8 0 0 0-3.73 23c.6.1.81-.26.81-.58v-2.3c-3.3.72-4-1.4-4-1.4-.54-1.38-1.32-1.75-1.32-1.75-1.08-.74.08-.72.08-.72 1.2.09 1.82 1.23 1.82 1.23 1.06 1.82 2.79 1.3 3.47.99.1-.77.41-1.3.75-1.6-2.64-.3-5.41-1.32-5.41-5.86 0-1.3.46-2.36 1.22-3.2-.12-.3-.53-1.5.12-3.15 0 0 1-.32 3.27 1.22a11.3 11.3 0 0 1 5.96 0c2.27-1.54 3.26-1.22 3.26-1.22.66 1.65.25 2.85.13 3.15a4.6 4.6 0 0 1 1.22 3.2c0 4.55-2.78 5.55-5.43 5.85.43.37.81 1.09.81 2.2v3.36c0 .32.22.69.82.58A11.8 11.8 0 0 0 12 .5Z" />
        </svg>
        <span>GitHub</span>
      </a>
      <ThemeToggle />
    </div>
  </header>
  <main class="container">
    <RouterView v-slot="{ Component }">
      <KeepAlive include="HomeView" :max="1">
        <component :is="Component" />
      </KeepAlive>
    </RouterView>
  </main>
  <footer class="container site-footer">
    <span>数据来自<a :href="BAZAAR_INDEX_URL" target="_blank" rel="noreferrer">集市公开索引</a>，历史记录由本站采集。<a href="https://github.com/siyuan-note/siyuan/issues/16711" target="_blank" rel="noreferrer">了解背景</a></span>
    <span><a :href="SITE_REPO_URL" target="_blank" rel="noreferrer">源码</a> · 数据许可 <a :href="DATA_LICENSE_URL" target="_blank" rel="noreferrer">CC BY 4.0</a> · <a href="https://www.highcharts.com" target="_blank" rel="noreferrer">Highcharts</a> 个人非商业许可</span>
  </footer>
</template>

<style scoped>
.site-header {
  background: var(--surface);
  border-bottom: 1px solid var(--line);
}

.site-bar, .brand, .source, .site-footer {
  display: flex;
  align-items: center;
}

.site-bar {
  min-height: 68px;
  gap: 20px;
}

.brand {
  margin-right: auto;
  gap: 11px;
  font-size: 1.25rem;
  font-weight: bold;
  letter-spacing: .02em;
}

.source {
  gap: 8px;
  min-height: 40px;
  color: var(--secondary);
}

.site-footer {
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding-block: 24px 36px;
  font-size: .8125rem;
  color: var(--muted);
}

.site-footer a {
  text-decoration: underline;
  text-underline-offset: 3px;
}

@media (max-width: 600px) {
  .site-bar { min-height: 58px; gap: 8px; }
  .brand { font-size: 1.0625rem; gap: 8px; }
  .brand img { width: 29px; height: 29px; }
  .source { width: 40px; justify-content: center; }
  .source span { display: none; }
}
</style>
