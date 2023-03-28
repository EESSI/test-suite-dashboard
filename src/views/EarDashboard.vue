<template>
  <div class="d-flex w-100 h-100 flex-row flex-grow-1 justify-content-between">
    <div class="h-100 d-flex flex-column col-7 px-0">

      <div class="card m-1 p-2 shadow d-flex justify-content-start align-items-center flex-column flex-grow-1">
        <BarPlot v-if="applicationData.length > 0" ylabel="GFLOPS/watt" xlabel="Job Id" :barData="barData"/>
        <div v-else class="d-flex justify-content-center align-items-center flex-column h-100">
          <div> No application data available to show! </div>
        </div>  
      </div>

      <div class="h-100 d-flex flex-row flex-grow-2">
        <div class="card m-1 p-2 shadow d-flex justify-content-start align-items-center flex-column flex-grow-1">
          <ScatterPlot :scatter-data="performanceRoofLineData" ylabel="Performance [GFLOP/s]" xlabel="Operational intensity [FLOPS/Byte]"  :xrange="[0.0001,100]" :yrange="[0.001, 10000]"  :limitline="true" :limitlinecurve="(x)=>120*x" :limitlinecurveinverse="(y)=>y/120"/><!-- :limitlinecurve="(x)=>Math.min(0.011999403410066596*1.6440630320406302**x,3000)" :limitlinecurveinverse="(y)=>Math.log(y/0.011999403410066596)/Math.log(1.6440630320406302)"/> -->
        </div>
      </div>
    </div>

    <div class="h-100 d-flex flex-column col-3 px-0">

      <div class="card m-1 p-3 shadow d-flex justify-content-start align-items-center flex-column">
          <h6 clas="align-self-start">Application information</h6>
          <small v-if="activeApplication" class="position-absolute text-right text-corner">Application id: {{ activeApplication.job_id }}</small>
          <div v-if="!activeApplication" class="d-flex justify-content-center align-items-center flex-column h-100">
            <strong v-if="activeApplication"> No application characteristics available for the selected application! </strong>
            <strong v-else> No application selected! </strong>
          </div>
          <div class="d-flex justify-content-between align-items-start flex-column w-100" v-if="activeApplicationInformation">
            <div class="d-flex justify-content-between align-items-start flex-row w-100" 
                 v-for="(content, attribute) in activeApplicationInformation?activeApplicationInformation:{}" :key="attribute">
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
          <small v-if="activeApplication" class="position-absolute text-right text-corner">Application id: {{ activeApplication.job_id }}</small>
          <div class="d-flex justify-content-center align-items-center flex-column h-100">
            <strong class="align-self-center">Under construction.</strong>
          </div>
      </div>

      <div v-show="activeApplication" class="card m-1 p-3 shadow d-flex justify-content-start align-items-center flex-column">
        <h6>Energy consumption</h6>
        <small v-if="activeApplication" class="position-absolute text-right text-corner">Application id: {{ activeApplication.job_id }}</small>
        <div v-else class="d-flex justify-content-center align-items-center flex-column h-100">
          <div> No application information available </div>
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
          <h6>Query application information</h6>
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
        <small v-if="activeApplication" class="position-absolute text-right text-corner">Application id: {{ activeApplication.job_id }}</small>
        <div v-if="!percentageData" class="d-flex justify-content-center align-items-center flex-column h-100">
          <strong v-if="activeApplication"> No Energy/Power distribution available for the selected application! </strong>
          <strong v-else> No application selected! </strong>
        </div>
        <NormalizedPercentageBar :percentage-data="percentageData" v-if="percentageData"/>
      </div>

      <div class="card m-1 p-2 pt-3 shadow d-flex justify-content-start align-items-center flex-column h-100 flex-grow-1">
        <h6 class="mb-0">Application characteristics</h6>
        <small v-if="activeApplication" class="position-absolute text-right text-corner">Application id: {{ activeApplication.job_id }}</small>
        <div v-if="!horizontalBarData" class="d-flex justify-content-center align-items-center flex-column h-100">
          <strong v-if="activeApplication"> No application characteristics available for the selected application! </strong>
          <strong v-else> No application selected! </strong>
        </div>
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

    <Tooltip :title="'Application information'" :class="[hoverApplicationInformation ? 'd-flex' : 'd-none']" :toolTipData="hoverApplicationInformation" :position="tooltipPos"/>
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
import { ApplicationInfo, StepInfo, NodeInfo, ApplicationRoofData } from '../store/modules/EarModule'
import numeral from 'numeral'

const BACKEND_URL = `${process.env.VUE_APP_EAR_BACKEND_URL}`;

interface TableApplicationInfo extends Omit<ApplicationInfo, 'steps' | 'consumption_equivalents' | 'slurm_data'> {
  steps:any[],
}

interface TableStepInfo extends Omit<StepInfo, 'node_data'> {
  node_data:any[],
}

const userFaceValueUnitMapping = {
  job_id: {
    name: 'JobId',                   
    factor:1, 
    exceptionMapping:{
      value:undefined, 
      replacement:'undefined'
    }, 
    indent:false
  }, 
  step_id: {
    name: 'StepId',                   
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:false
  }, 
  node_id: {
    name: 'Architecture',                   
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:false
  }, 
  app_name: {
    name: 'Application name',
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:false
  }, 
  nodes: {
    name: 'Number of nodes',         
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:false
  },
  avg_gflops_per_watt: {
    name: 'Average efficiency (GFLOP/Watt)',   
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:true, 
    subValue: {variable:'std_gflop_per_watt', label:'σ'}
  }, 
  avg_gflops_per_joule: {
    name: 'Average efficiency (GFLOP/J)',   
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:true,  
    subValue: {variable:'std_gflops_per_joule', label:'σ'}
  }, 
  avg_dc_power: {
    name: 'Average dc power (W)',    
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:true, 
    subValue: {variable:'std_dc_power', label:'σ'}
  }, 
  avg_intensity: {
    name: 'Average intensity (FLOPS/Byte)',        
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:true,
    subValue: {variable:'std_intensity', label:'σ'}
  }, 
  avg_gflops_per_second: {
    name: 'Average performance (GFLOP/s)', 
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:true,
    subValue: {variable:'std_gflops_per_second', label:'σ'}
  },  
  avg_frequency:{
    name: 'Average frequency (Ghz)', 
    factor:1000000, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:true,
    subValue: {variable:'std_frequency', label:'σ'}
  }, 
  avg_gbs: {
    name: 'Average data rate (GB/s)',
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:true,
    subValue: {variable:'std_gbs', label:'σ'}
  }, 
  energy_j: {
    name: 'Energy in Joule (J)',     
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:false
  }, 
  energy_kwh: {
    name: 'Energy in kWh (kWh)',     
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:false
  }, 
  policy: {
    name: 'Policy',                  
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:false
  },  
  procs: {
    name: 'Processes',               
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:false
  },  
  threshold: {
    name: 'Threshold',               
    factor:1, 
    exceptionMapping:{value:-1, replacement:'N/A'}, 
    indent:false
  },  
  time: {
    name: 'Time (s)',                
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:false
  }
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

    const activeApplication = computed(()=> {
      return store.state.ear.activeApplication      
    })

    const availableJobs : ComputedRef<Array<number>> = computed(()=>applicationData.value.map((app: ApplicationInfo)=>app.job_id))
    const availableSteps : ComputedRef<Array<number>> = computed(()=>activeApplication.value ? applicationData.value.find((app: ApplicationInfo)=>app.job_id == activeApplication.value.job_id).steps.map((step: StepInfo)=>step.step) : [])    

    const excludeColumns = ['consumption_equivalents', 'slurm_data']
    const excludePlotColumns = ['consumption_equivalents', 'slurm_data', 'app_name', 'policy', 'steps', 'node_data', 'node']

    const applicationData = computed(() => {
      return store.state.ear.applicationData
    })

    const consumptionEquivalents = computed(()=> {
      let ce = applicationData.value.length != 0 && activeApplication.value ? applicationData.value.find((app: ApplicationInfo)=>app.job_id == activeApplication.value.job_id).consumption_equivalents : []
      ce.map(d=>{
        d['info'] = extraInfoEnergyEquivalent[d.type]
        return d
      })
      return ce;
    })

    // When new application data comes in change active application to first application in the list
    watch(applicationData, ()=>{
      store.commit('ear/SET_ACTIVE_APPLICATION', undefined)
    })

    const barData = computed(() => {
      let bd = [];
      if(applicationData.value.length!=0){
        bd = applicationData.value.map((appinfo: ApplicationInfo)=>{
          let steps = appinfo.steps;
          let step0 = steps.find((step:StepInfo)=>step.step == "0")
          return { 'name':appinfo.job_id, 'value': step0 ? step0.avg_gflops_per_watt : undefined }    
        }).filter(bde=>bde.value)
      }
      return bd;
    })

    const percentageData = computed(() => {
      if(activeApplication.value && activeApplication.value.owned){
        let step0 = applicationData.value.find(app=>app.job_id == activeApplication.value.job_id).steps.find((step:StepInfo)=>step.step == "0")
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
      return store.state.ear.roofLineData.map((d : ApplicationRoofData)=>{
        return {'name':d.job_id, 'x':d.avg_intensity, 'x-std': d.std_intensity, 'y':d.avg_gflops_per_second, 'y-std': d.std_gflops_per_second, 'owned':d.owned, 'metaData': d}
      });
    })

    const horizontalBarData = computed(() => {
      let barData = undefined
      if(activeApplication.value && activeApplication.value?.owned){
        let step0 = applicationData.value.find((d:ApplicationInfo)=>d.job_id==activeApplication.value.job_id).steps.find((step:StepInfo)=>step.step == "0")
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
        store.dispatch('ear/get_applicationData', {'queryData':{'user':username.value}})
      }
      else{
        store.dispatch('ear/get_applicationData', {'queryData':{'ids':idsArr}})
      }
    }

    onMounted(() => {
      store.dispatch('ear/get_roofline_data')
    })    

    const hoverApplicationInformation = computed(()=> {
      return formatApplicationInformation(store.state.ear.hoverApplication)
    })

    const activeApplicationInformation = computed(()=> {
      return formatApplicationInformation(store.state.ear.activeApplication)
    })

    function formatApplicationInformation(app){
      let formattedApplicationData = null;
      if(app){
        let job_id = app.job_id
        let step_id = app.step_id
        formattedApplicationData = {}
        let jd = applicationData.value.find((d:ApplicationInfo)=>d.job_id==job_id&&d.step_id==step_id)
        let rld = store.state.ear.roofLineData.find((d:ApplicationRoofData)=>d.job_id==job_id&&d.step_id==step_id)
        let sd = jd?jd.steps[0]:null

        Object.entries(userFaceValueUnitMapping).forEach(([key, mapping])=>{
          if(jd && jd[key] != null){
            formattedApplicationData[mapping.name] = {'text': jd[key] == mapping.exceptionMapping.value ? 
                                         mapping.exceptionMapping.replacement : typeof jd[key] == 'number' ? 
                                         numeral(jd[key]/mapping.factor).format('0.[000]') : jd[key],
                                 'indent': mapping.indent}

          }
          else if(rld && rld[key] != null){
            formattedApplicationData[mapping.name] = {'text': rld[key] == mapping.exceptionMapping.value ?
                                         mapping.exceptionMapping.replacement : typeof rld[key] == 'number' ? 
                                         numeral(rld[key]/mapping.factor).format('0.[000]'): rld[key],
                                'indent': mapping.indent}
          }
          else if(sd && sd[key] != null){
            formattedApplicationData[mapping.name] = {'text': sd[key] == mapping.exceptionMapping.value ?
                                         mapping.exceptionMapping.replacement : typeof sd[key] == 'number' ? 
                                         numeral(sd[key]/mapping.factor).format('0.[000]'): sd[key],
                                'indent': mapping.indent}
          }
        })
      }
      return formattedApplicationData   
    }

    return{
        applicationData,
        submitQuery,
        ids,
        username,
        barData,
        activeApplication,
        availableJobs,
        availableSteps,
        consumptionEquivalents,
        percentageData,
        performanceRoofLineData,
        horizontalBarData,
        hoverApplicationInformation,
        activeApplicationInformation,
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
