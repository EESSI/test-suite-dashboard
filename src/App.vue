<template>
  <!-- This should be styled better without 2 divs but somehow h-100 only works when the outer div doesn't have a margin -->
  <template v-if="reframeOnly">
    <reframe-dashboard/>
  </template>
  <template v-else>
    <div class="d-flex h-100 flex-column">
      <div class="d-flex card shadow p-2 m-1 h-100">
          <router-link v-for="route in routes" :to="route.path" class="mb-1 nav-button"><img :src="route.meta.iconUrl" class="w-100"/></router-link>
      </div>
    </div>
    <router-view/>
  </template>
</template>

<script lang="ts">

import { ref } from 'vue';
import ReframeDashboard from './views/ReframeDashboard.vue'
import router from './router';
import { RouteRecordRaw } from 'vue-router';
export default {
  components: {
    ReframeDashboard
  },
  setup() {
    const reframeOnly = ref(import.meta.env.VITE_REFRAME_ONLY);
    const routes = ref<Array<RouteRecordRaw>>(router.getRoutes())
    return {
      reframeOnly,
      routes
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
