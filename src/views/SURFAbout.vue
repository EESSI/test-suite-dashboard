<template>
<div class="d-flex flex-column justify-content-start flex-grow-1 h-100 w-100 col-18 m-0 p-0 add-y-scroll-only">
    <div class="w-100 flex-grow-0 justify-content-center align-items-center">
        <h1>HPC dashboards</h1>
        <h2>Developed and maintained by the SURF HPCV team</h2>
    </div>
    <!-- Left column EAR, middle column Reframe, right XALT (future) -->
    <div class="d-flex w-100 justify-content-between align-items-left add-y-scroll-only align-top">
        <div class="col-sm text-start">
            <hr/>
            <h4 style="text-align: center">EAR dashboard</h4>
            <hr/>
            <EARChangelog />
        </div>
        <div v-if='isAdvisor' class="col-sm text-start">
            <hr/>
            <h4 style="text-align: center">ReFrame dashboard</h4>
            <hr/>
            <ReframeChangelog />
        </div>
    </div>
</div>
</template>

<script setup lang="ts">
import ReframeChangelog from './ReframeChangelog.vue'
import EARChangelog from './EARChangelog.vue'
import { checkRoles } from '@/utils/keycloakUtils';
import { onMounted, ref, computed } from 'vue';
import { useStore } from 'vuex';
import config from '@/config';

const store = useStore();

const isAdvisor = ref<boolean>(false);

const roles = computed(() => {
    return store.state.roles
})

onMounted(()=>{
    isAdvisor.value = checkRoles(roles.value, ['advisor']) || config.env.VITE_DISABLEAUTH
})

</script>

<style>
.add-y-scroll-only {
    overflow-x:hidden!important;
    overflow-y:auto!important;
}
</style>