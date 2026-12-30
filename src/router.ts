import { createRouter, createWebHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'

let listPosition = 0

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/p/:name', name: 'package', component: () => import('./views/PackageView.vue'), props: true },
  ],
  scrollBehavior(to, _from, savedPosition) {
    if (to.name === 'home') return savedPosition ?? { top: listPosition }
    return { top: 0 }
  },
})

router.beforeEach((to, from) => {
  if (from.name === 'home' && to.name === 'package') listPosition = window.scrollY
})
