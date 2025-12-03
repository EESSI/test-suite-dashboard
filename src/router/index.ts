import { createRouter, createWebHistory, createMemoryHistory, RouteRecordRaw } from 'vue-router'

import homeIcon from '@/assets/home-button.png'
import earIcon from '@/assets/energy.png'
import reframeIcon from '@/assets/reframe.png'
import xaltIcon from '@/assets/XALT_Sticker.png'
import aboutIcon from '@/assets/about.png'
import store from "./../store";
import { checkRoles } from '@/utils/keycloakUtils'
import config from '@/config'

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean, 
    roles?: string[], 
    description?: string,
    iconUrl: string
  }
}

const surf_routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Home.vue'),
    meta: { iconUrl: homeIcon},
  },
  {
    path: '/ear',
    name: 'EAR',
    component: () => import('../views/EarDashboard.vue'),
    meta: { requiresAuth: true, 
            roles: ['user', 'advisor'], 
            description: "The EAR (Energy Aware Runtime) dashboard will give an inside into the energy usage of your jobs.",
            iconUrl: earIcon
          },
  },
  {
    path: '/reframe',
    name: 'ReFrame',
    component: () => import('../views/ReframeDashboard.vue'),
    meta: { requiresAuth: true, 
            roles: ['advisor'], 
            description: "The Reframe dashboard will provide regression tests and benchmarks visualizations ran Snellius.",
            iconUrl: reframeIcon
          },
  },
  {
    path: '/xalt',
    name: 'XALT',
    component: () => import('../views/XaltDashboard.vue'),
    meta: { requiresAuth: true, 
            roles: ['advisor'], 
            description: "The Xalt dashhboard visualizes the Xalt data, giving inside on the usage of modules and executable information on Snellius.",
            iconUrl: xaltIcon
          },
  },
  {
    path: '/about',
    name: 'About',
    component: () => import('../views/SURFAbout.vue'),
    meta: { 
      description: "Here you can find all the information on the latest changes of the dashboard in the form of patch notes.",
      iconUrl: aboutIcon
    },
  },
]

const eessi_routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'ReFrame',
    component: () => import('../views/ReframeDashboard.vue'),
  },
  // Not linked in the UI itself, but still nice to have available
  {
    path: '/about',
    name: 'About',
    component: () => import('../views/EESSIAbout.vue')
  }
]

const router = createRouter({
  history: import.meta.env.SSR === false ? createWebHistory(import.meta.env.BASE_URL) : createMemoryHistory(),
  routes: config.env.VITE_REFRAME_ONLY ? eessi_routes : surf_routes
})

let keycloak;
if(!import.meta.env.SSR){
  const { useKeycloak } = await import('@dsb-norge/vue-keycloak-js')
  keycloak = useKeycloak()
}

router.beforeEach((to, from) => {
  //Handle client side authentication

  store.dispatch('setAuthMessage',undefined)

  if(config.env.VITE_REFRAME_ONLY || config.env.VITE_DISABLEAUTH){
    return true; // navigation always allowed in non-authenticated environment of EESSI 
  }

  if(!import.meta.env.SSR){
    document.title = `${to.name as string} - SURF HPC Dashboard`;
  }

  if(!keycloak?.authenticated && to.name !== "Home"){
    store.dispatch('setAuthMessage', 'You are not authenticated, please login.')
    return { name: 'Home' }
  }

  if(to.meta.roles){
    if(keycloak?.resourceAccess && !checkRoles(keycloak?.resourceAccess[config.env.VITE_KEYCLOAK_CLIENT_ID].roles, to.meta.roles) && to.name !== "Home"){
      store.dispatch('setAuthMessage', `You are not authorized to access the ${to.name.toString()} dashboard.`)
      return { name: 'Home' }
    }  
  }

  return true; // No return is allowed but returning true to show that its validated, authenticated and authorized.
});

export default router
