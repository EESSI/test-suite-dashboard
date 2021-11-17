<template>
  <!-- This should be styled better without 2 divs but somehow h-100 only works when the outer div doesn't have a margin -->
  <div class="d-flex h-100 flex-column">
    <div class="d-flex card shadow p-2 m-1 h-100">
      <router-link to="/" class="mb-1"><img src="@/assets/energy.png" class="nav-button"/></router-link>
      <router-link to="/reframe"><img src="@/assets/reframe.png" class="nav-button"/></router-link>
    </div>
  </div>
  <router-view/>
</template>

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
  width:40px;
  height:40px;
  border-radius: 4px;
  border: 1px solid rgba(0,0,0,.125);
}

.nav-button:hover {
  background: rgba(238, 238, 238, 0.7);
}
</style>
