import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import EarDashboard from '../views/EarDashboard.vue'
import ReframeDashboard from '../views/ReframeDashboard.vue'
import XaltDashboard from '../views/XaltDashboard.vue'
import SURFAbout from '../views/SURFAbout.vue'
import EESSIAbout from '../views/EESSIAbout.vue'

const surf_routes: Array<RouteRecordRaw> = [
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
    path: '/xalt',
    name: 'XALT',
    component: XaltDashboard
  },
  {
    path: '/about',
    name: 'About',
    component: SURFAbout
  }
]

const eessi_routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'ReFrame',
    component: ReframeDashboard
  },
  // Not linked in the UI itself, but still nice to have available
  {
    path: '/about',
    name: 'About',
    component: EESSIAbout
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: import.meta.env.VITE_REFRAME_ONLY ? eessi_routes : surf_routes
})

router.beforeEach((to, from, next) => {
  document.title = import.meta.env.VITE_REFRAME_ONLY
        ? "EESSI Reframe dashboard"
        : `${to.name as string} - SURF HPC Dashboard`;
  next();
});

export default router
