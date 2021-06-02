<template>
  <div class="d-flex w-100 h-100 px-4 mb-4 justify-content-start align-items-stretch flex-column">

    <div class="d-flex flex-row flex-grow justify-content-between">

      <div class="d-flex flex-column flex-grow">
        <div class="card m-2 p-4 shadow d-flex justify-content-start align-items-start flex-column h-100">
          <BarPlot ylabel="GFLOPS/watt" xlabel="Job Id" signal-value="5000" :barData="barData"/>
        </div>
        <div class="card m-2 p-4 shadow d-flex justify-content-start align-items-center flex-column h-100">
          <h4>Energy/Power distribution</h4>
          <p v-if="activeJob" class="mb-2">For job with id: {{ activeJob }}</p>
          <div class="d-flex justify-content-center align-items-center flex-column h-100">
            <strong class="align-self-center"> Under construction. </strong>
          </div>
        </div>
      </div>

      <div class="d-flex flex-column">

        <div class="card m-2 p-4 shadow d-flex justify-content-start align-items-center flex-column flex-grow">
            <h3 clas="align-self-start">Recommendations</h3>
            <div class="d-flex justify-content-center align-items-center flex-column h-100">
              <strong class="align-self-center">Recommendations are not available yet!</strong>
            </div>
        </div>

        <div v-show="activeJob" class="card m-2 p-4 shadow d-flex justify-content-start align-items-center flex-column flex-grow">
          <h3 class="mb-2">Energy consumption</h3>
          <p v-if="activeJob" class="mb-2">For job with id: {{ activeJob }}</p>
          <div v-else class="d-flex justify-content-center align-items-center flex-column h-100">
            <div> No job information available</div>
          </div>
          <template :key="ce.type" v-for="ce in consumptionEquivalents">
            <div class="align-self-start d-flex flex-column mb-4" :title="ce.tooltip">
              <h4 class="align-self-start"> {{ ce.type }}: </h4>
              <div class="d-flex flex-row align-items-center">
                <img class="icon mr-2" :src="`http://localhost:7777${ce.icon}`"/>
                <strong class="mr-1"> {{ ce.value.toFixed(6) }} </strong>
                <small> {{ ce.unit }} </small>
              </div>
            </div>
          </template>
        </div>
      
      </div>

      <div class="d-flex flex-column">

        <div class="card m-2 p-4 shadow d-flex  align-items-center flex-column">
            <h3>Query job information</h3>
            <form v-on:submit.prevent="submitQuery">
              <div class="form-group">
                <label for="username">User name</label>
                <input :disabled="ids.length != 0" v-model="username" type="text" class="form-control" id="username" :placeholder="[ids.length == 0 ? 'Type a username' : 'Remove job ids']">
                <label for="jobids">Job ids</label>
                <input :disabled="username.length != 0" v-model="ids" type="text" class="form-control" id="jobids" :placeholder="[username.length == 0 ? 'Type job ids comma separated (xxxx, xxxx, ...)' : 'Remove username']">
              </div>
              <button type="submit" class="btn btn-primary">Submit</button>
            </form>
        </div>

        <div class="card m-2 p-4 shadow d-flex justify-content-start align-items-center flex-column h-100">
          <h3 class="mb-2">Application characteristics</h3>
          <p v-if="activeJob" class="mb-2">For job with id: {{ activeJob }}</p>
          <div class="d-flex justify-content-center align-items-center flex-column h-100">
            <strong class="align-self-center"> Under construction.</strong>
          </div>
        </div>
      </div>

    </div>

    <!-- <div class="d-flex flex-row">
      <div class="card m-2 p-4 shadow d-flex justify-content-start align-items-stretch flex-column fit-content-height flex-grow h-100">
          <h3 class="align-self-center mb-2">Raw EAR data</h3>
          <div class="d-flex align-self-start flex-row mb-2">
            <button class="btn btn-padding mr-2" :class="[activeTab == 'job' ? 'btn-primary' : 'btn-secondary']" @click="setActiveTab('job')">All jobs</button>
            <button class="btn btn-padding mr-2" :class="[activeTab == 'step' ? 'btn-primary' : 'btn-secondary']" @click="setActiveTab('step')">Individual job</button>
            <button class="btn btn-padding mr-2" :class="[activeTab == 'node' ? 'btn-primary' : 'btn-secondary']" @click="setActiveTab('node')">Individual step</button>
            <div class="alert alert-primary mr-2 mb-0" > Selected job_id: 
              <select class="form-select mr-2" v-model="activeJob">
                <template :key="id" v-for="id in availableJobs">
                  <option :value="id">{{ id }}</option>
                </template>
              </select>
            </div>
            <div class="alert alert-primary mr-2 mb-0"> Selected step:
              <select class="form-select mr-2" v-model="activeStep">
                <template :key="id" v-for="id in availableSteps">
                  <option :value="id">{{ id }}</option>
                </template>
              </select>
            </div>
          </div>
          <DynamicTable class="pr-2 pb-2 w-100 h-100" :tableData="tableData"/>
      </div>
    </div> -->
  </div>
</template>

<script lang="ts">
import { defineComponent, computed, ref, ComputedRef, watch} from 'vue';
import ParallelPlot from '@/components/ParallelPlot.vue';
import BarPlot from '@/components/BarPlot.vue';
import DynamicTable from '@/components/DynamicTable.vue';
import { useStore } from 'vuex'
import { JobInfo, StepInfo, NodeInfo } from '../store'

interface TableJobInfo extends Omit<JobInfo, 'steps' | 'consumption_equivalents' | 'slurm_data'> {
  steps:any[],
}

interface TableStepInfo extends Omit<StepInfo, 'node_data'> {
  node_data:any[],
}

export default defineComponent({
  name: 'Dashboard',
  components: {
    BarPlot,
    //DynamicTable,
  },
  setup(){
    const store = useStore()

    const ids = ref("");
    const username = ref("");

    const activeTab = ref("job")

    const availableJobs : ComputedRef<Array<number>> = computed(()=>jobData.value.map((job: JobInfo)=>job.job_id))
    const availableSteps : ComputedRef<Array<number>> = computed(()=>{
      return activeJob.value ? jobData.value.find((job: JobInfo)=>job.job_id == activeJob.value).steps.map((step: StepInfo)=>step.step) : []
    })

    const activeJob = ref<number | undefined>(undefined);

    const activeStep = ref<number | undefined>(undefined);

    const excludeColumns = ['consumption_equivalents', 'slurm_data']
    const excludePlotColumns = ['consumption_equivalents', 'slurm_data', 'app_name', 'policy', 'steps', 'node_data', 'node']

    const jobData = computed(() => {
      return store.state.jobData
    })

    const consumptionEquivalents = computed(()=> {
      return jobData.value.length != 0 && activeJob.value ? jobData.value.find((job: JobInfo)=>job.job_id == activeJob.value).consumption_equivalents : [];
    })

    // When new job data comes in change active job to first job in the list
    watch(jobData, ()=>{
      if(jobData.value.length != 0){
        activeJob.value = jobData.value[0].job_id
        let firstStep = jobData.value.find((job:JobInfo)=>job.job_id == activeJob.value).steps[0]
        activeStep.value = firstStep ? firstStep.step : undefined; 
      }
    })

    const tableData = computed(() => {
      let td = []
      if(jobData.value.length!=0){
        switch(activeTab.value){
          case 'job':{
            let jd = jobData.value;
            td = jd.map((ji : JobInfo)=>{
              let tdji : TableJobInfo = Object.assign({}, ji) as TableJobInfo;
              tdji.steps = ji.steps.map((si:StepInfo)=>si.step)
              excludeColumns.forEach((key:string)=>{
                delete tdji[key]
              })
              return tdji
            })
            break;
          }
          case 'step':{
            let sd = jobData.value.find((job:JobInfo)=>job.job_id == activeJob.value).steps;
            td = sd.map((si : StepInfo)=>{
              let tdsi : TableStepInfo = Object.assign({}, si);
              tdsi.node_data = si.node_data.map((ni:NodeInfo)=>ni.node)
              return tdsi
            })
            break;
          }
          case 'node':{
            let nd = jobData.value.find((job:JobInfo)=>job.job_id == activeJob.value).steps.find((step:StepInfo)=>step.step == activeStep.value).node_data;
            td = nd;
            break;
          }
          default: {
            console.log('Undefined tab')
            break;
          }
        }
      }
      return td;
    })

    const plotData = computed(() => {
      let pd = []
      if(jobData.value.length!=0){
        switch(activeTab.value){
          case 'job':{
            let jd = jobData.value;
            pd = jd.map((ji : JobInfo)=>{
              let pdji = Object.assign({}, ji);
              excludePlotColumns.forEach((key:string)=>{
                delete pdji[key]
              })
              return pdji
            })
            break;
          }
          case 'step':{
            let sd = jobData.value.find((job:JobInfo)=>job.job_id == activeJob.value).steps;
            pd = sd.map((si : StepInfo)=>{
              let pdsi : TableStepInfo = Object.assign({}, si);
              excludePlotColumns.forEach((key:string)=>{
                delete pdsi[key]
              })
              return pdsi
            })
            break;
          }
          case 'node':{
            let nd = jobData.value.find((job:JobInfo)=>job.job_id == activeJob.value).steps.find((step:StepInfo)=>step.step == activeStep.value).node_data;
            pd = nd.map((ni : NodeInfo)=>{
              let pdni = Object.assign({}, ni);
              excludePlotColumns.forEach((key:string)=>{
                delete pdni[key]
              })
              return pdni
            })
            break;
          }
          default: {
            console.log('Undefined tab')
            break;
          }
        }
      }
      return pd;
    })

    const barData = computed(() => {
      return [
        {name: '234623456', value:4566}, 
        {name: '234623463', value:7846}, 
        {name: '8456845', value:2345}];
    })

    function submitQuery(){
      let idsArr : string[] = ids.value.split(',')
      if(username.value.length != 0){
        store.dispatch('get_jobdata', {'queryData':{'user':username.value}})
      }
      else{
        store.dispatch('get_jobdata', {'queryData':{'ids':idsArr}})
      }
    }

    function setActiveTab(tab:string){
      activeTab.value = tab
    }

    return{
        jobData,
        submitQuery,
        ids,
        username,
        activeTab,
        setActiveTab,
        tableData,
        plotData,
        barData,
        activeJob,
        activeStep,
        availableJobs,
        availableSteps,
        consumptionEquivalents
    }
  }
});
</script>

<style scoped lang="scss">

.flex-grow {
  flex: 1;
}

.fit-content{
  width:fit-content;
}

.fit-content-height{
  height: fit-content;
}

.btn-padding {
  padding: .75rem 1.25rem;
}

.icon {
  width: 4vw;
  height: 4vw;
}

</style>
