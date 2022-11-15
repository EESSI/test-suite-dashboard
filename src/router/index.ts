import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import EarDashboard from '../views/EarDashboard.vue'
import ReframeDashboard from '../views/ReframeDashboard.vue'
import XaltDashboard from '../views/XaltDashboard.vue'
import About from '../views/About.vue'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'Ear',
    component: EarDashboard
  },
  {
    path: '/reframe',
    name: 'Reframe',
    component: ReframeDashboard
  },
  {
    path: '/xalt',
    name: 'Xalt',
    component: XaltDashboard
  },
  {
    path: '/about',
    name: 'About',
    component: About
  }
]

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes
})

export default router
