<template>
  <div class="d-flex w-100 h-100 flex-row flex-grow-1 justify-content-between">
    <div class="h-100 d-flex flex-column col-7 px-0">

      <div class="card m-1 p-2 shadow d-flex justify-content-start align-items-center flex-column flex-grow-1">
        <BarPlot v-if="jobData.length > 0" ylabel="GFLOPS/watt" xlabel="Job Id" :barData="barData"/>
        <div v-else class="d-flex justify-content-center align-items-center flex-column h-100">
          <div> No job data available to show! </div>
        </div>  
      </div>

      <div class="h-100 d-flex flex-row flex-grow-2">
        <!-- <div class="card m-1 p-2 shadow d-flex justify-content-start align-items-center flex-column flex-grow-1">
          <ScatterPlot :scatter-data="energyRoofLineData" ylabel="Efficiency [GFLOP/J]" xlabel="Operational intensity [FLOPS/Byte]" :xrange="[0.0001,100]" :yrange="[0.00001, 1000]"/>
        </div> -->

        <!-- Roofline function is y=min(0.011999403410066596*1.6440630320406302^x,3000) -->

        <div class="card m-1 p-2 shadow d-flex justify-content-start align-items-center flex-column flex-grow-1">
          <ScatterPlot :scatter-data="performanceRoofLineData" ylabel="Performance [GFLOP/s]" xlabel="Operational intensity [FLOPS/Byte]"  :xrange="[0.0001,100]" :yrange="[0.001, 10000]"  :limitline="true" :limitlinecurve="(x)=>120*x" :limitlinecurveinverse="(y)=>y/120"/><!-- :limitlinecurve="(x)=>Math.min(0.011999403410066596*1.6440630320406302**x,3000)" :limitlinecurveinverse="(y)=>Math.log(y/0.011999403410066596)/Math.log(1.6440630320406302)"/> -->
        </div>
      </div>
    </div>

    <div class="h-100 d-flex flex-column col-3 px-0">

      <div class="card m-1 p-3 shadow d-flex justify-content-start align-items-center flex-column">
          <h6 clas="align-self-start">Job information</h6>
          <small v-if="activeJob" class="position-absolute text-right text-corner">Job id: {{ activeJob }}</small>
          <div v-if="!activeJob" class="d-flex justify-content-center align-items-center flex-column h-100">
            <strong v-if="activeJob"> No application characteristics available for the selected job! </strong>
            <strong v-else> No job selected! </strong>
          </div>
          <div class="d-flex justify-content-between align-items-start flex-column w-100" v-if="activeJobInformation">
            <div class="d-flex justify-content-between align-items-start flex-row w-100" 
                 v-for="(content, attribute) in activeJobInformation?activeJobInformation:{}" :key="attribute">
              <div :class="[content.indent ? 'pl-4' : 'pl-0']" class="d-flex col-8 pr-1 justify-content-start">
                <div class="text-left"><b>{{ attribute }}</b></div>
              </div>
              <div class="d-flex col-4 px-0 justify-content-start">
                <div class="text-left" >{{ content.text }}</div>
              </div>
            </div>
          </div>
      </div>

      <div class="card m-1 p-3 shadow d-flex justify-content-start align-items-center flex-column flex-grow-1">
          <h6 clas="align-self-start">Recommendations</h6>
          <small v-if="activeJob" class="position-absolute text-right text-corner">Job id: {{ activeJob }}</small>
          <div class="d-flex justify-content-center align-items-center flex-column h-100">
            <strong class="align-self-center">Under construction.</strong>
          </div>
      </div>

      <div v-show="activeJob" class="card m-1 p-3 shadow d-flex justify-content-start align-items-center flex-column">
        <h6>Energy consumption</h6>
        <small v-if="activeJob" class="position-absolute text-right text-corner">Job id: {{ activeJob }}</small>
        <div v-else class="d-flex justify-content-center align-items-center flex-column h-100">
          <div> No job information available </div>
        </div>
        <template :key="ce.type" v-for="(ce) in consumptionEquivalents">
          <div class="align-self-center d-flex flex-column" :title="ce.tooltip">
            <!-- <h6 class="align-self-start"> {{ ce.type }}: </h6> -->
            <div class="d-flex flex-row align-items-center align-self-center">
              <img class="icon mr-2" :src="`${backendurl}${ce.icon}`"/>
              <div class="d-flex flex-row align-items-center">
                <strong class="mr-1"> {{ ce.value.toFixed(6) }} </strong>
                <small> {{ ce.unit }} </small>
              </div>
            </div>
            <small>{{ce.info}}</small>
          </div>
        </template>
      </div>
    
    </div>

    <div class="h-100 d-flex flex-column col-2 px-0">

      <div class="card m-1 p-3 shadow d-flex  align-items-center flex-column flex-shrink-1">
          <h6>Query job information</h6>
          <form class="mt-2 w-100" v-on:submit.prevent="submitQuery">
            <div class="d-flex form-group flex-row">
              <label for="username" class="col-form-label mr-2 flex-grow-1">User name</label>
              <input :disabled="ids.length != 0" v-model="username" type="text" class="form-control w-75" id="username" :placeholder="[ids.length == 0 ? 'Type a username' : 'Remove job ids']">
            </div>
            <div class="d-flex form-group flex-row">
              <label for="jobids" class="col-form-label mr-2 flex-grow-1">Job ids</label>
              <input :disabled="username.length != 0" v-model="ids" type="text" class="form-control w-75" id="jobids" :placeholder="[username.length == 0 ? 'Type job ids comma separated (xxxx, xxxx, ...)' : 'Remove username']">
            </div>
            <button type="submit" class="btn btn-primary">Submit</button>
          </form>
      </div>

      <div class="card m-1 p-2 pt-3 shadow d-flex justify-content-start align-items-center flex-column h-100 flex-shrink-1">
        <h6>Energy/Power distribution</h6>
        <small v-if="activeJob" class="position-absolute text-right text-corner">Job id: {{ activeJob }}</small>
        <div v-if="!percentageData" class="d-flex justify-content-center align-items-center flex-column h-100">
          <strong v-if="activeJob"> No Energy/Power distribution available for the selected job! </strong>
          <strong v-else> No job selected! </strong>
        </div>
        <NormalizedPercentageBar :percentage-data="percentageData" v-if="percentageData"/>
      </div>

      <div class="card m-1 p-2 pt-3 shadow d-flex justify-content-start align-items-center flex-column h-100 flex-grow-1">
        <h6 class="mb-0">Application characteristics</h6>
        <small v-if="activeJob" class="position-absolute text-right text-corner">Job id: {{ activeJob }}</small>
        <div v-if="!horizontalBarData" class="d-flex justify-content-center align-items-center flex-column h-100">
          <strong v-if="activeJob"> No application characteristics available for the selected job! </strong>
          <strong v-else> No job selected! </strong>
        </div>

        <!-- <SpiderPlot :spider-data="spiderData" :axes="[{axis:'GB/s', range:[0,140]}, 
                                                      {axis:'CPI', range:[0,6]},
                                                      {axis:'I/O', range:[0,1]},
                                                      {axis:'Load balancing', range:[0,1]},
                                                      {axis:'MPI comm', range:[0,1]}]" v-if="spiderData"/>           -->

        <HorizontalBarPlot :bar-data="horizontalBarData" :axes="[{name:'GB/s', range:[0,140], units:undefined}, 
                                                      {name:'CPI', range:[0,6], units:undefined},
                                                      {name:'I/O', range:[0,1], units:undefined},
                                                      {name:'Load balancing', range:[0,1], units:undefined},
                                                      {name:'MPI comm', range:[0,1], units:undefined}]" v-if="horizontalBarData"/>                                                                 

      </div>
      <div class="my-2 d-flex w-100 h-small justify-content-end">
          <img class="mr-2 h-100" alt="EAR logo" src="../assets/ear.png">
          <img class="mr-2" alt="SURF logo" src="../assets/surf.svg">
      </div>
    </div>

    <Tooltip :title="'Job information'" :class="[hoverJobInformation ? 'd-flex' : 'd-none']" :toolTipData="hoverJobInformation" :position="tooltipPos"/>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed, ref, ComputedRef, watch, onMounted} from 'vue';
import BarPlot from '@/components/BarPlot.vue';
import NormalizedPercentageBar from '@/components/NormalizedPercentageBar.vue';
import ScatterPlot from '@/components/ScatterPlot.vue';
import HorizontalBarPlot from '@/components/HorizontalBarPlot.vue';
import Tooltip from '@/components/Tooltip.vue';
import { useStore } from 'vuex'
import { JobInfo, StepInfo, NodeInfo, JobRoofData } from '../store/modules/EarModule'
import numeral from 'numeral'

const BACKEND_URL = `${process.env.VUE_APP_EAR_BACKEND_URL}`;

interface TableJobInfo extends Omit<JobInfo, 'steps' | 'consumption_equivalents' | 'slurm_data'> {
  steps:any[],
}

interface TableStepInfo extends Omit<StepInfo, 'node_data'> {
  node_data:any[],
}

const userFaceValueUnitMapping = {
  job_id:       {name: 'JobId',                   factor:1, exceptionMapping:{value:undefined, replacement:'undefined'}, indent:false}, 
  app_name:     {name: 'Application name',        factor:1, exceptionMapping:{value:undefined, replacement:'undefined'}, indent:false}, 
  nodes:        {name: 'Number of nodes',         factor:1, exceptionMapping:{value:undefined, replacement:'undefined'}, indent:false},
  avg_gflops_per_watt: {name: 'Average efficiency (GFLOP/Watt)',   factor:1, exceptionMapping:{value:undefined, replacement:'undefined'}, indent:true}, 
  avg_gflops_per_joule: {name: 'Average efficiency (GFLOP/J)',   factor:1, exceptionMapping:{value:undefined, replacement:'undefined'}, indent:true}, 
  avg_dc_power: {name: 'Average dc power (W)',    factor:1, exceptionMapping:{value:undefined, replacement:'undefined'}, indent:true}, 
  avg_intensity: {name: 'Average intensity (FLOPS/Byte)',        factor:1, exceptionMapping:{value:undefined, replacement:'undefined'}, indent:true}, 
  avg_gflops_per_second: {name: 'Average performance (GFLOP/s)', factor:1, exceptionMapping:{value:undefined, replacement:'undefined'}, indent:true},  
  avg_frequency:{name: 'Average frequency (Ghz)', factor:1000000, exceptionMapping:{value:undefined, replacement:'undefined'}, indent:true}, 
  avg_gbs:      {name: 'Average data rate (GB/s)',factor:1, exceptionMapping:{value:undefined, replacement:'undefined'}, indent:true}, 
  energy_j:     {name: 'Energy in Joule (J)',     factor:1, exceptionMapping:{value:undefined, replacement:'undefined'}, indent:false}, 
  energy_kwh:   {name: 'Energy in kWh (kWh)',     factor:1, exceptionMapping:{value:undefined, replacement:'undefined'}, indent:false}, 
  policy:       {name: 'Policy',                  factor:1, exceptionMapping:{value:undefined, replacement:'undefined'}, indent:false},  
  procs:        {name: 'Processes',               factor:1, exceptionMapping:{value:undefined, replacement:'undefined'}, indent:false},  
  threshold:    {name: 'Threshold',               factor:1, exceptionMapping:{value:-1, replacement:'N/A'}, indent:false},  
  time:         {name: 'Time (s)',                factor:1, exceptionMapping:{value:undefined, replacement:'undefined'}, indent:false}, 
}

const extraInfoEnergyEquivalent = {
  'House holds':'Number of average house holds over a year.',
  'Solar panel area':'Area needed for the same amount of energy.',
  'Electric car distance':'Drivable distance average electric car.',
}

export default defineComponent({
  name: 'Dashboard',
  components: {
    NormalizedPercentageBar,
    BarPlot,
    ScatterPlot,
    HorizontalBarPlot,
    Tooltip,
  },
  setup(){
    const store = useStore()

    const ids = ref("");
    const username = ref("");

    const backendurl = ref(BACKEND_URL);

    const activeTab = ref("job")

    const activeJob = computed(()=> {
      return store.state.ear.activeJob      
    })

    const availableJobs : ComputedRef<Array<number>> = computed(()=>jobData.value.map((job: JobInfo)=>job.job_id))
    const availableSteps : ComputedRef<Array<number>> = computed(()=>activeJob.value ? jobData.value.find((job: JobInfo)=>job.job_id == activeJob.value).steps.map((step: StepInfo)=>step.step) : [])    

    const excludeColumns = ['consumption_equivalents', 'slurm_data']
    const excludePlotColumns = ['consumption_equivalents', 'slurm_data', 'app_name', 'policy', 'steps', 'node_data', 'node']

    const jobData = computed(() => {
      return store.state.ear.jobData
    })

    const consumptionEquivalents = computed(()=> {
      let ce = jobData.value.length != 0 && activeJob.value ? jobData.value.find((job: JobInfo)=>job.job_id == activeJob.value).consumption_equivalents : []
      ce.map(d=>{
        d['info'] = extraInfoEnergyEquivalent[d.type]
        return d
      })
      return ce;
    })

    // When new job data comes in change active job to first job in the list
    watch(jobData, ()=>{
      store.commit('ear/SET_ACTIVE_JOB', undefined)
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
          default: {
            console.log('Undefined tab')
            break;
          }
        }
      }
      return td;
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

    const performanceRoofLineData = computed(() => {
      return store.state.ear.roofLineData.map((d : JobRoofData)=>{
        return {'name':d.job_id, 'x':d.avg_intensity, 'y':d.avg_gflops_per_second, 'owned':d.owned}
      });
    })

    const energyRoofLineData = computed(() => {
      return store.state.ear.roofLineData.map((d : JobRoofData)=>{
        return {'name':d.job_id, 'x':d.avg_intensity, 'y':d.avg_gflops_per_joule, 'owned':d.owned}
      });
    })

    const horizontalBarData = computed(() => {
      let barData = undefined
      if(activeJob.value){
        let step0 = jobData.value.find((d:JobInfo)=>d.job_id==activeJob.value).steps.find((step:StepInfo)=>step.step == "0")
        barData = [
              {name:"GB/s",value:step0.avg_gbs_per_node},
              {name:"CPI",value:step0.avg_cpi_per_node},
              {name:"I/O",value:0},
              {name:"Load balancing",value:0},
              {name:"MPI comm",value:0},
            ]
      }
      return barData;
    })

    const tooltipPos = computed(() => {
      return store.state.ear.tooltipPos
    })

    function submitQuery(){
      let idsArr : string[] = ids.value.split(',')
      if(username.value.length != 0){
        store.dispatch('ear/get_jobdata', {'queryData':{'user':username.value}})
      }
      else{
        store.dispatch('ear/get_jobdata', {'queryData':{'ids':idsArr}})
      }
    }

    function setActiveTab(tab:string){
      activeTab.value = tab
    }

    onMounted(() => {
      store.dispatch('ear/get_roofline_data')
    })    

    const hoverJobInformation = computed(()=> {
      return formatJobInformation(store.state.ear.hoverJob)
    })

    const activeJobInformation = computed(()=> {
      return formatJobInformation(store.state.ear.activeJob)
    })

    function formatJobInformation(job){
      let fjd = null;
      if(job){
        fjd = {}
        let jd = jobData.value.find((d:JobInfo)=>d.job_id==job)
        let rld = store.state.ear.roofLineData.find((d:JobRoofData)=>d.job_id==job)
        let sd = jd?jd.steps[0]:null

        Object.entries(userFaceValueUnitMapping).forEach(([key, mapping])=>{
          if(jd && jd[key]){
            fjd[mapping.name] = {'text': jd[key] == mapping.exceptionMapping.value ? 
                                         mapping.exceptionMapping.replacement : typeof jd[key] == 'number' ? 
                                         numeral(jd[key]/mapping.factor).format('0.[000]') : jd[key],
                                 'indent': mapping.indent}

          }
          else if(rld && rld[key]){
            fjd[mapping.name] = {'text': rld[key] == mapping.exceptionMapping.value ?
                                         mapping.exceptionMapping.replacement : typeof rld[key] == 'number' ? 
                                         numeral(rld[key]/mapping.factor).format('0.[000]'): rld[key],
                                'indent': mapping.indent}
          }
          else if(sd && sd[key]){
            fjd[mapping.name] = {'text': sd[key] == mapping.exceptionMapping.value ?
                                         mapping.exceptionMapping.replacement : typeof sd[key] == 'number' ? 
                                         numeral(sd[key]/mapping.factor).format('0.[000]'): sd[key],
                                'indent': mapping.indent}
          }
        })
      }
      return fjd   
    }

    return{
        jobData,
        submitQuery,
        ids,
        username,
        activeTab,
        setActiveTab,
        tableData,
        barData,
        activeJob,
        availableJobs,
        availableSteps,
        consumptionEquivalents,
        percentageData,
        performanceRoofLineData,
        energyRoofLineData,
        horizontalBarData,
        hoverJobInformation,
        activeJobInformation,
        tooltipPos,
        backendurl
    }
  }
});
</script>

<style lang="scss">

// Dashboard

.flex-grow-1 {
  flex: 1;
}

.flex-shrink-1 {
  flex: 0 1;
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
  width: 2vw;
  height: 2vw;
}

// plots

.plot-text-label {
  font-size:0.8rem!important;
}

.plot-text-tick {
  font-size:0.6rem!important;
}

.plot-text-legend {
  font-size:0.8rem!important; 
}

.h-small {
  height: 2.5vh!important;
}

.text-corner {
  top:0.1rem;
  right:0.3rem;
}

.w-70 {
  width: 70%; 
}

</style>
