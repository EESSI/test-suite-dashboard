<template>
<div class="d-flex flex-column justify-content-start flex-grow-1 h-100 w-100 col-18 m-0 p-0 add-y-scroll-only">
    <div class="w-100 flex-grow-0 justify-content-center align-items-center row">
        <div class="col-2">&nbsp;</div>
        <div class="col-6 text-start">
            <h1 style="text-align: center">EESSI ReFrame dashboard</h1>
            <h2 style="text-align: center">Developed and maintained by the SURF HPCV team</h2>
            <ReframeChangelog />
        </div>
        <div class="col-2">&nbsp;</div>
    </div>
</div>
</template>

<script setup>
import ReframeChangelog from './ReframeChangelog.vue'
</script>

<style>
.add-y-scroll-only {
    overflow-x:hidden!important;
    overflow-y:auto!important;
}
</style>