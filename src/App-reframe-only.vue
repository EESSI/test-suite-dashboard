<template>
  <ReframeDashboard/>
</template>

<script lang="ts">
import ReframeDashboard from './views/ReframeDashboard.vue'
export default {
  components: {
    ReframeDashboard
  },
  setup() {
    // ...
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
