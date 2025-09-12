<template>
    <div class="d-flex flex-column justify-content-center align-items-center w-100 h-100">
        <h1 class="mb-3">Welcome</h1>
        <h2 style="margin-bottom: 4em;">to the SURF HPC-dashboards</h2>
        <div v-if="accessDenied" class="alert alert-warning" role="alert">
            You don't have the permissions to access the dashboard you tried to access.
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
import { defineComponent, inject, ref, useSSRContext  } from 'vue';
import router from '../router'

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
    let ssrContext;    
    if(import.meta.env.SSR){
        ssrContext = useSSRContext()
    }
    
    const accessDenied = ref<boolean>(ssrContext?.accessDenied)

    const dashboardCards = ref<Array<CardItem>>([])

    const routes = router.getRoutes()

    dashboardCards.value = routes.reduce((routes, route)=>{
        if(!['Home','About'].includes(route.name.toString())){
            routes.push({ 
                title: route.name.toString(),
                description: route.meta.description as string,
                path: route.path,
                icon: route.meta.iconUrl
            })
        }
        return routes;
    },[])

    function openDashboard(path:string){
        router.push(path)
    }

    return {
        dashboardCards,
        accessDenied,
        openDashboard
    }
  }
});
</script>

<style>
.hover-highlight:hover {
    outline: 2px solid #3498db;
}
</style>