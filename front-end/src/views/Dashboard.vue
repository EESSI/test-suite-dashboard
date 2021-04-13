<template>
  <div class="d-flex w-100 h-100 justify-content-center align-items-center flex-column">
    <div class="card m-2 p-2 shadow d-flex justify-content-center align-items-center flex-column">
        <h3>Job signature plot</h3>
        <ParallelPlot/>
    </div>
    <div class="card m-2 p-2 shadow d-flex justify-content-center align-items-center flex-column">
        <h3>Raw ear data</h3>
        <DynamicTable :tableData="tableData"/>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import ParallelPlot from '@/components/ParallelPlot.vue';
import DynamicTable from '@/components/DynamicTable.vue';

export default defineComponent({
  name: 'Dashboard',
  components: {
    ParallelPlot,
    DynamicTable,
  },
  setup(){
    let tableData = {'a':[4,5,3,2], 'b':[5,2521,1,235], 'c':[2,455,62,1]}
    return{
        tableData
    }
  }
});
</script>
