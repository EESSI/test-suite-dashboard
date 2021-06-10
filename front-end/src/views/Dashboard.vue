<template>
  <div class="d-flex w-100 h-100 px-4 justify-content-start align-items-stretch flex-column">

    <div class="d-flex w-100 h-100 flex-row flex-grow-1 justify-content-between">

      <div class="h-100 d-flex flex-column flex-grow-2">
        <div class="card m-2 p-4 shadow d-flex justify-content-start align-items-center flex-column h-100">
          <BarPlot v-if="jobData.length > 0" ylabel="GFLOPS/watt" xlabel="Job Id" :signal-value="4.5" :barData="barData"/>
          <div v-else class="d-flex justify-content-center align-items-center flex-column h-100">
            <div> No job data available to show! </div>
          </div>  
        </div>
        <div class="card m-2 p-4 shadow d-flex justify-content-start align-items-center flex-column h-100">
          <ScatterPlot :scatter-data="roofLineData" ylabel="Performance [GFLOPS]" xlabel="Operational intensity [FLOPS/Byte]"/>
        </div>
      </div>

      <div class="h-100 d-flex flex-column">

        <div class="card m-2 p-4 shadow d-flex justify-content-start align-items-center flex-column flex-grow-1">
            <h4 clas="align-self-start">Recommendations</h4>
            <div class="d-flex justify-content-center align-items-center flex-column h-100">
              <strong class="align-self-center">Under construction.</strong>
            </div>
        </div>

        <div v-show="activeJob" class="card m-2 p-4 shadow d-flex justify-content-start align-items-center flex-column flex-grow-1">
          <h4 class="mb-2">Energy consumption</h4>
          <p v-if="activeJob" class="mb-2">For job with id: {{ activeJob }}</p>
          <div v-else class="d-flex justify-content-center align-items-center flex-column h-100">
            <div> No job information available </div>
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

      <div class="h-100 d-flex flex-column flex-grow-1">

        <div class="card m-2 p-4 shadow d-flex  align-items-center flex-column flex-grow-1">
            <h4>Query job information</h4>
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

        <div class="card m-2 p-4 shadow d-flex justify-content-start align-items-center flex-column h-100 flex-grow-1">
          <h4>Energy/Power distribution</h4>
          <p v-if="activeJob" class="mb-2">For job with id: {{ activeJob }}</p>
          <div v-if="!percentageData" class="d-flex justify-content-center align-items-center flex-column h-100">
            <strong v-if="activeJob"> No Energy/Power distribution available for the selected job! </strong>
            <strong v-else> No job selected! </strong>
          </div>
          <NormalizedPercentageBar :percentage-data="percentageData" v-if="percentageData"/>
        </div>

        <div class="card m-2 p-4 shadow d-flex justify-content-start align-items-center flex-column h-100 flex-grow-1">
          <h4 class="mb-2">Application characteristics</h4>
          <!-- <p v-if="activeJob" class="mb-2">For job with id: {{ activeJob }}</p>
          <div v-if="!spiderData" class="d-flex justify-content-center align-items-center flex-column h-100">
            <strong v-if="activeJob"> No application characteristics available for the selected job! </strong>
            <strong v-else> No job selected! </strong>
          </div> -->
          <small class="align-self-center">Under construction, placeholder image:</small>
          <img class="align-self-center w-50 h-auto" alt="EAR logo" src="../assets/template-spiderplot.png">
<!-- 
          <h4>Spider plot</h4>
          <SpiderPlot :spider-data="spiderData" v-if="spiderData"/>          
 -->
        </div>
      </div>

    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed, ref, ComputedRef, watch, onMounted} from 'vue';
import BarPlot from '@/components/BarPlot.vue';
import NormalizedPercentageBar from '@/components/NormalizedPercentageBar.vue';
import ScatterPlot from '@/components/ScatterPlot.vue';
import { useStore } from 'vuex'
import { JobInfo, StepInfo, NodeInfo, JobRoofData } from '../store'

interface TableJobInfo extends Omit<JobInfo, 'steps' | 'consumption_equivalents' | 'slurm_data'> {
  steps:any[],
}

interface TableStepInfo extends Omit<StepInfo, 'node_data'> {
  node_data:any[],
}

export default defineComponent({
  name: 'Dashboard',
  components: {
    NormalizedPercentageBar,
    BarPlot,
    ScatterPlot,
  },
  setup(){
    const store = useStore()

    const ids = ref("");
    const username = ref("");

    const activeTab = ref("job")

    const activeJob = computed(()=> {
      return store.state.activeJob      
    })
    const activeStep = ref<number | string | undefined>(undefined);

    const availableJobs : ComputedRef<Array<number>> = computed(()=>jobData.value.map((job: JobInfo)=>job.job_id))
    const availableSteps : ComputedRef<Array<number>> = computed(()=>activeJob.value ? jobData.value.find((job: JobInfo)=>job.job_id == activeJob.value).steps.map((step: StepInfo)=>step.step) : [])    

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
        store.commit('SET_ACTIVE_JOB', jobData.value[0].job_id)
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
      let bd = [];
      if(jobData.value.length!=0){
        bd = jobData.value.map((ji: JobInfo)=>{
          let steps = ji.steps;
          let step0 = steps.find((step:StepInfo)=>step.step == "0")
          return { 'name':ji.job_id, 'value': step0 ? step0.avg_gflops_per_watt : undefined }    
        }).filter(bde=>bde.value)
      }
      return bd;
    })

    const percentageData = computed(() => {
      if(activeJob.value){
        let step0 = jobData.value.find(j=>j.job_id == activeJob.value).steps.find((step:StepInfo)=>step.step == "0")
        return step0 && !(step0.total_step_pck_power == 0 
                          && step0.total_step_gpu_power == 0 
                          && step0.total_step_dram_power == 0 
                          && step0.total_step_other_power == 0 
                          && step0.total_step_dc_power == 0) ? {'cpu':step0.total_step_pck_power/step0.total_step_dc_power, 
                        'gpu':step0.total_step_gpu_power/step0.total_step_dc_power, 
                        'ram':step0.total_step_dram_power/step0.total_step_dc_power, 
                        'other':step0.total_step_other_power/step0.total_step_dc_power} : undefined;
      }
      else{
        return undefined;
      }
    })

    const roofLineData = computed(() => {
      return store.state.roofLineData.map((d : JobRoofData)=>{
        return {'name':d.job_id, 'x':d.avg_intensity, 'y':d.avg_gflops}
      });
    })

    const spiderData = computed(() => {
      let defaultSpiderData = [
          [
          {axis:"Email",value:0.59},
          {axis:"Social Networks",value:0.56},
          {axis:"Internet Banking",value:0.42},
          {axis:"News Sportsites",value:0.34},
          {axis:"Search Engine",value:0.48},
          {axis:"View Shopping sites",value:0.14},
          {axis:"Paying Online",value:0.11},
          {axis:"Buy Online",value:0.05},
          {axis:"Stream Music",value:0.07},
          {axis:"Online Gaming",value:0.12},
          {axis:"Navigation",value:0.27},
          {axis:"App connected to TV program",value:0.03},
          {axis:"Offline Gaming",value:0.12},
          {axis:"Photo Video",value:0.4},
          {axis:"Reading",value:0.03},
          {axis:"Listen Music",value:0.22},
          {axis:"Watch TV",value:0.03},
          {axis:"TV Movies Streaming",value:0.03},
          {axis:"Listen Radio",value:0.07},
          {axis:"Sending Money",value:0.18},
          {axis:"Other",value:0.07},
          {axis:"Use less Once week",value:0.08}
          ],[
          {axis:"Email",value:0.48},
          {axis:"Social Networks",value:0.41},
          {axis:"Internet Banking",value:0.27},
          {axis:"News Sportsites",value:0.28},
          {axis:"Search Engine",value:0.46},
          {axis:"View Shopping sites",value:0.29},
          {axis:"Paying Online",value:0.11},
          {axis:"Buy Online",value:0.14},
          {axis:"Stream Music",value:0.05},
          {axis:"Online Gaming",value:0.19},
          {axis:"Navigation",value:0.14},
          {axis:"App connected to TV program",value:0.06},
          {axis:"Offline Gaming",value:0.24},
          {axis:"Photo Video",value:0.17},
          {axis:"Reading",value:0.15},
          {axis:"Listen Music",value:0.12},
          {axis:"Watch TV",value:0.1},
          {axis:"TV Movies Streaming",value:0.14},
          {axis:"Listen Radio",value:0.06},
          {axis:"Sending Money",value:0.16},
          {axis:"Other",value:0.07},
          {axis:"Use less Once week",value:0.17}
          ]
        ];

      return defaultSpiderData;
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

    onMounted(() => {
      store.dispatch('get_roofline_data')
    })    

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
        consumptionEquivalents,
        percentageData,
        roofLineData,
        spiderData,
    }
  }
});
</script>

<style scoped lang="scss">

.flex-grow-1 {
  flex: 1;
}

.flex-grow-2 {
  flex: 2;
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
