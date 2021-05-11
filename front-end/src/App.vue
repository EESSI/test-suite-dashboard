<template>
  <div id="nav">
    <router-link to="/">Dashboard</router-link> |
    <router-link to="/about">About</router-link>
  </div>
  <router-view/>
  <div class="d-flex w-100 h-5 justify-content-end">
      <img class="mr-2 h-100" alt="EAR logo" src="./assets/ear.png">
      <img class="mr-2" alt="SURF logo" src="./assets/surf.svg">
  </div>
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
  padding: 30px;

  a {
    font-weight: bold;
    color: #2c3e50;

    &.router-link-exact-active {
      color: #42b983;
    }
  }
}

.h-5 {
  height: 5vh!important;
}
</style>
