<template>
    <div class="d-flex flex-column justify-content-center align-items-center w-100 h-100">
        <h1 class="mb-3">Welcome</h1>
        <h2 class="mb-3">{{ userId }}</h2>
        <h2 style="margin-bottom: 4em;">to the SURF HPC-dashboards</h2>
        <div v-if="authMessage" class="my-3 alert alert-warning" role="alert">
            {{ authMessage }}
        </div>

        <div v-if="keyCloakError" class="my-3 alert alert-danger" role="alert">
            {{ keyCloakError }}
        </div>

        <h3 class="mb-3">Select one of the following dashboards:</h3>
        <div class="d-flex flex-row jutify-content-start align-items-center">
            <div v-for="card in dashboardCards" style="cursor: pointer; width: 10vw;" class="d-flex flex-column card justify-content-around h-100 mx-2  hover-highlight" @click="openDashboard(card.path)">
                <img style="width: 10vw;" :src="card.icon"/>
                <div>
                    <h4>{{ card.title }}</h4>
                
                    <p>{{ card.description }}</p>
                </div>
            </div>
        </div>
    </div>
</template>

<script lang="ts">
import { computed, defineComponent, inject, onMounted, ref, useSSRContext  } from 'vue';
import router from '../router'
import { useStore } from 'vuex';
import { checkRoles } from '@/utils/keycloakUtils';
import config from '@/config';

interface CardItem {
    title: string,
    description: string,
    path:string,
    icon:string
}

export default defineComponent({
  name: 'Home',
  props: {
    
  },
  setup(props){

    const store = useStore()

    const userId = computed(() => {
      return store.state.userId
    })

    const roles = computed(() => {
      return store.state.roles
    })

    const authMessage = computed(() => {
      return store.state.authMessage
    })

    const keyCloakError = computed(() => {
      return store.state.keyCloakError
    })

    const dashboardCards = ref<Array<CardItem>>([])

    const routes = router.getRoutes()

    onMounted(async ()=>{

        let keycloak;
        if(!import.meta.env.SSR){
            const { useKeycloak } = await import('@dsb-norge/vue-keycloak-js')
            keycloak = useKeycloak()
        }

        dashboardCards.value = routes.reduce((cards, route)=>{
            if(!['Home','About'].includes(route.name.toString()) && ((roles.value && checkRoles(roles.value,  route.meta.roles)) || config.env.VITE_DISABLEAUTH)){
                cards.push({ 
                    title: route.name.toString(),
                    description: route.meta.description as string,
                    path: route.path,
                    icon: route.meta.iconUrl
                })
            }
            return cards;
        },[])
    })
   
    function openDashboard(path:string){
        router.push(path)
    }

    return {
        dashboardCards,
        keyCloakError,
        authMessage,
        openDashboard,
        userId,
        roles
    }
  }
});
</script>

<style>
.hover-highlight:hover {
    outline: 2px solid #3498db;
}
</style>