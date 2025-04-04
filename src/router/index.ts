import { createRouter, createWebHistory, createMemoryHistory, RouteRecordRaw } from 'vue-router'
import EarDashboard from '../views/EarDashboard.vue'
import ReframeDashboard from '../views/ReframeDashboard.vue'
import ReframeAllureDashboard from '../views/ReframeAllureDashboard.vue'
import XaltDashboard from '../views/XaltDashboard.vue'
import About from '../views/About.vue'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'EAR',
    component: EarDashboard
  },
  {
    path: '/reframe',
    name: 'ReFrame',
    component: ReframeDashboard
  },
  {
    path: '/allure',
    name: 'ReFrameAllure',
    component: ReframeAllureDashboard
  },
  {
    path: '/xalt',
    name: 'XALT',
    component: XaltDashboard
  },
  {
    path: '/about',
    name: 'About',
    component: About
  }
]

const router = createRouter({
  history: import.meta.env.SSR === false ? createWebHistory(import.meta.env.BASE_URL) : createMemoryHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  document.title = `${to.name as string} - SURF HPC Dashboard`;
  next();
});

export default router
