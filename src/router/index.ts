import { createRouter, createWebHistory, createMemoryHistory, RouteRecordRaw } from 'vue-router'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'EAR',
    component: () => import('../views/EarDashboard.vue')
  },
  {
    path: '/reframe',
    name: 'ReFrame',
    component: () => import('../views/ReframeDashboard.vue')
  },
  // {
  //   path: '/allure',
  //   name: 'ReFrameAllure',
  //   component: () => import('../views/ReframeAllureDashboard.vue')
  // },
  {
    path: '/xalt',
    name: 'XALT',
    component: () => import('../views/XaltDashboard.vue')
  },
  {
    path: '/about',
    name: 'About',
    component: () => import('../views/About.vue')
  }
]

const router = createRouter({
  history: import.meta.env.SSR === false ? createWebHistory(import.meta.env.BASE_URL) : createMemoryHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  if(!import.meta.env.SSR){
    document.title = `${to.name as string} - SURF HPC Dashboard`;
  }
  next();
});

export default router
