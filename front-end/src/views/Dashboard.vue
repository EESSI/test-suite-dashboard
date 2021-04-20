<template>
  <div class="d-flex w-100 h-100 justify-content-center align-items-center flex-column">
    <div class="d-flex flex-row">
      <div class="card m-2 p-2 shadow d-flex justify-content-center align-items-center flex-column">
          <h3>Job signature plot</h3>
          <ParallelPlot/>
      </div>
      <div class="card m-2 p-2 shadow d-flex  align-items-center flex-column">
          <h3>Query job information</h3>
          <form v-on:submit.prevent="submitQuery">
            <div class="form-group">
              <label for="jobids">Job ids</label>
              <input v-model="ids" type="text" class="form-control" id="jobids" placeholder="Type job ids comma separated (xxxx, xxxx, ...)">
            </div>
            <button type="submit" class="btn btn-primary">Submit</button>
          </form>
      </div>
    </div>
    <div class="fit-content card m-2 p-2 shadow d-flex justify-content-center align-items-center flex-column">
        <h3>Raw ear data</h3>
        <DynamicTable :tableData="jobData"/>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed, ref } from 'vue';
import ParallelPlot from '@/components/ParallelPlot.vue';
import DynamicTable from '@/components/DynamicTable.vue';
import { useStore } from 'vuex'
import { JobInfo } from '../store'

export default defineComponent({
  name: 'Dashboard',
  components: {
    ParallelPlot,
    DynamicTable,
  },
  setup(){
    const store = useStore()

    const ids = ref("");

    const jobData = computed(() => {
        return store.state.jobData
    })

    function submitQuery(){
      let idsArr : string[] = ids.value.split(',')
      store.dispatch('get_jobdata', {'ids':idsArr})
    }

    return{
        jobData,
        submitQuery,
        ids
    }
  }
});
</script>

<style scoped lang="scss">
.flex-grow {
  flex-grow: 1;
}
.fit-content{
  width:fit-content;
}
</style>
