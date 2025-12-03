<template>
  <!-- This should be styled better without 2 divs but somehow h-100 only works when the outer div doesn't have a margin -->
  <template v-if="reframeOnly">
    <reframe-dashboard/>
  </template>
  <template v-else>
    <div class="d-flex h-100 flex-column" v-if="routes.length !== 0">
      <div class="d-flex card shadow p-2 m-1 h-100">
          <router-link v-for="route in routes" :to="route.path" class="mb-1 nav-button"><img :src="route.meta.iconUrl" class="w-100"/></router-link>
          <div @click="logout" v-if="authenticated" class="mb-1 nav-button" style="margin-top: auto;"><img src="./assets/logout.png" class="w-100"/></div>
      </div>
    </div>
    <router-view/>
  </template>
</template>

<script lang="ts">

import { computed, onMounted, ref, watch } from 'vue';
import ReframeDashboard from './views/ReframeDashboard.vue'
import router from './router';
import { RouteRecordRaw } from 'vue-router';
import { checkRoles } from './utils/keycloakUtils';
import { useStore } from 'vuex';
import config from './config';
export default {
  components: {
    ReframeDashboard
  },
  setup() {
    const store = useStore()
    const reframeOnly = ref(config.env.VITE_REFRAME_ONLY);
    const routes = ref<Array<RouteRecordRaw>>([])
    const authenticated = ref<boolean>(false);
    let keycloak;

    const roles = computed(()=>store.state.roles)

    watch(()=> roles, ()=>{
      setupAllowedRoutes()
    })

    onMounted(async ()=>{

      if(!import.meta.env.SSR){
          const { useKeycloak } = await import('@dsb-norge/vue-keycloak-js')
          keycloak = useKeycloak()
      }

      authenticated.value = keycloak.authenticated

      setupAllowedRoutes()
    })

    function setupAllowedRoutes(){
      routes.value = router.getRoutes().filter((route)=>{
        return route.meta.roles == undefined || // no roles specified means access to all roles
               roles.value && checkRoles(roles.value,  route.meta.roles) ||
               config.env.VITE_DISABLEAUTH
      })
    }

    function logout(){
      keycloak.logoutFn()
    }

    return {
      reframeOnly,
      routes,
      authenticated,
      logout
    }
  }
}
</script>

<style lang="scss">
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
}

#nav {

  a {
    font-weight: bold;
    color: #2c3e50;

    &.router-link-exact-active {
      color: #42b983;
    }
  }
}

.nav-button {
  display: flex;
  justify-content: center;
  align-items: center;
  width:40px;
  height:40px;
  border-radius: 4px;
  border: 1px solid rgba(0,0,0,.125);
}

.nav-button:hover {
  background: rgba(238, 238, 238, 0.7);
}
</style>
