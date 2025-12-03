<template>
  <div class="d-flex w-100 h-100 flex-column flex-grow-1 justify-content-between">
    <div class="d-flex w-100 vh-50 flex-row flex-grow-1 justify-content-between">
      <div class="h-100 d-flex flex-column col-10 px-0">
          <div class="vh-10 w-100 d-flex flex-row px-0">
            <div class="w-100 card m-1 p-2 shadow d-flex justify-content-start align-items-center flex-column">
              <h6>Energy consumption</h6>
              <small v-if="activeApplication" class="position-absolute text-right right-corner">Job id: {{ activeApplication.job_id }}, Step id: {{ activeApplication.step_id }}</small>
              <div v-else class="d-flex justify-content-center align-items-center flex-column h-100">
                <div class="d-flex justify-content-center align-items-center flex-column" v-if="appsLoading">
                  <div class="loader"></div>
                  <div>The application data is currently loading!</div>
                </div>
                <strong v-else>
                  No application information to show, please query!
                </strong>
              </div>
              <div class="d-flex h-100 w-100 flex-row justify-content-between">
                <template :key="ce.type" v-for="(ce) in consumptionEquivalents">
                  <div class="align-self-center d-flex flex-column" :title="ce.tooltip">
                    <!-- <h6 class="align-self-start"> {{ ce.type }}: </h6> -->
                    <div class="d-flex flex-row align-items-center align-self-center">
                      <img class="icon me-2" :src="`${dynamicIcons[ce.type]}`"/>
                      <div class="d-flex flex-row align-items-center">
                        <strong class="me-1"> {{ ce.value.toFixed(6) }} </strong>
                        <small> {{ ce.unit }} </small>
                      </div>
                    </div>
                    <small>{{ce.info}}</small>
                  </div>
                </template>
              </div>
            </div>
            
            <div class="w-100 card m-1 p-2 shadow d-flex justify-content-start align-items-center flex-column">
              <div class='d-flex position-absolute'>
                <h6>Energy/Power distribution</h6>
              </div>
              <small v-if="activeApplication" class="position-absolute text-right right-corner">Job id: {{ activeApplication.job_id }}, Step id: {{ activeApplication.step_id }}</small>
              <div v-if="!percentageData" class="d-flex justify-content-center align-items-center flex-column h-100">
                <strong v-if="activeApplication"> No Energy/Power distribution available for the selected application! </strong>
                <strong v-else> No application selected! </strong>
              </div>
              <NormalizedPercentageBar :percentage-data="percentageData" v-if="percentageData"/>
            </div>
          </div>

          <div class="h-1 d-flex flex-row flex-grow-2">
            <div class="card m-1 p-2 shadow d-flex justify-content-start align-items-center flex-column flex-grow-1">
              <div class='d-flex position-absolute'>
                <h6>Application energy usage</h6>
              </div>
              <BarPlot v-if="barData.length > 0" 
                       ylabel="Total energy in kWh"  
                       xlabel="Time" 
                       :barData="barData" 
                       :activeValue="activeApplication?.sig_id"
                       :hoverValue="hoverApplication?.sig_id"
                       @on-active="(value)=>setActive(value)" 
                       @on-hover="(value)=>setHover(value)" 
                       @on-move="(e)=>moveTooltip(e)"/>
              <!-- <GraphPlot v-if="graphData.length > 0" ylabel="Total energy in kWh" xlabel="Time" :graphData="graphData"/> -->
              <div v-else class="d-flex justify-content-center align-items-center flex-column h-100">
                <div class="d-flex justify-content-center align-items-center flex-column" v-if="appsLoading">
                  <div class="loader"></div>
                  <div>The application data is currently loading!</div>
                </div>
                <div v-else>
                  No application data to show, please query!
                </div>
              </div>  
            </div>
          </div>
      </div>

      <div class="h-100 d-flex flex-column col-2 px-0">
          <div class="my-2 d-flex h-small justify-content-around">
            <img class="me-2 h-100 me-2" alt="EAR logo" src="../assets/ear.png">
            <img class="me-2" alt="SURF logo" src="../assets/surf.svg">
          </div>

          <div class="p-1 d-flex align-items-center flex-column flex-shrink-1">
            <div class="card shadow p-2 d-flex align-items-center flex-column w-100 add-y-scroll-only mh-20">
              <h6>Query application information</h6>
              <div class="d-flex w-100 h-100 add-y-scroll-only">
                <form class="mt-2 w-100" id="queryForm" v-on:submit.prevent="submitQuery">
                  <div class="d-flex form-group flex-row mb-1" v-if="isAdvisor">
                    <label for="username" class="col-form-label me-1 flex-grow-1 text-truncate">User name</label>
                    <input v-model="username" type="text" class="form-control w-70" id="username" :placeholder="'Type a username'">
                  </div>
                  <div class="d-flex form-group flex-row mb-1">
                    <label for="jobids" class="col-form-label me-1 flex-grow-1">Job ids</label>
                    <input v-model="ids" type="text" class="form-control w-70" id="jobids" :placeholder="'Type job ids comma separated (xxxx, xxxx, ...)'">
                  </div>
                  <div class="d-flex form-group flex-row mb-1">
                    <label for="limit" class="col-form-label me-1 flex-grow-1">Query limit</label>
                    <input v-model="queryLimit" type="number" class="form-control w-70" id="queryLimit" :placeholder="'The queried jobs will be limited to this number.'"/>
                  </div>
                  <div class="d-flex form-group flex-column pb-2">
                    <div class="d-flex flex-row w-100"> 
                      <div class="w-50">Start (date/time):</div>
                      <div class="w-50">End (date/time):</div>
                    </div>
                    <div class="d-flex flex-row w-100">
                      <input v-model="startDate" type="datetime-local" class="form-control w-50" id="startDate"/>
                      <input v-model="endDate" type="datetime-local" class="form-control w-50" id="endDate"/>
                    </div>
                  </div>
                </form>
              </div>
              <button type="submit" form="queryForm" class="btn btn-primary w-100">Submit</button>
            </div>
          </div>
          <div class="p-shadow-fix-1 d-flex justify-content-start align-items-center flex-column flex-grow-1 overflow-hidden">
            <div class="card shadow p-2 d-flex justify-content-start align-items-center flex-column flex-grow-1 w-100 overflow-hidden">
              <h6 class="mt-2">Application information</h6>
              <small v-if="activeApplication" class="position-absolute text-right right-corner">Job id: {{ activeApplication.job_id }}, Step id: {{ activeApplication.step_id }}</small>
              <div v-if="!activeApplication" class="d-flex justify-content-center align-items-center flex-column h-100">
                <strong v-if="activeApplication"> No application characteristics available for the selected application! </strong>
                <strong v-else> No application selected! </strong>
              </div>
              <div class="d-flex justify-content-between align-items-start flex-column w-100 h-100 add-y-scroll-only" v-if="activeApplicationInformation">
                <div class="d-flex justify-content-between align-items-start flex-row w-100" 
                    v-for="(content, attribute) in activeApplicationInformation?activeApplicationInformation:{}" :key="attribute">
                  <div :class="[content.indent ? 'ps-4' : 'ps-0']" class="d-flex col-8 pe-1 justify-content-start">
                    <div class="text-start text-truncate" :title="String(attribute)"><b>{{ attribute }}</b></div>
                  </div>
                  <div class="d-flex col-4 px-0 justify-content-start">
                    <div class="text-start text-truncate" :title="content.text">{{ content.text }}</div>
                </div>
              </div>
            </div>
          </div>
          
        </div>
      </div>
    </div>

    <div class="vh-50 w-100 d-flex flex-row px-0">
      <div class="h-1 d-flex flex-row flex-grow-1">
        <div class="card m-1 p-2 shadow d-flex justify-content-start align-items-center flex-column flex-grow-1 position-relative">
          <div v-if="performanceRoofLineData.length == 0" class="d-flex align-items-center justify-content-center flex-column w-100 h-100 position-absolute top-0 start-0">
            <div class="d-flex justify-content-center align-items-center flex-column" v-if="appsLoading">
              <div class="loader"></div>
              <div>The application data is currently loading!</div>
            </div>
            <strong v-else>
              No data to show, please query on the top right!
            </strong>
          </div>
          <ScatterPlot :scatter-data="performanceRoofLineData" 
                       ylabel="Performance [GFLOP/s]" 
                       xlabel="Operational intensity [FLOPS/Byte]"  
                       :xrange="[1.1213085749082416e-9,2600000]" 
                       :yrange="[1.1076100037143988e-8, 260000]"
                       @on-active="(value)=>setActive(value)" 
                       @on-hover="(value)=>setHover(value)" 
                       @on-move="(e)=>moveTooltip(e)"/>
        </div>
      </div>
      <div class="card m-1 p-2 pt-3 shadow d-flex justify-content-start align-items-center flex-column flex-grow-1">
          <h6 class="mb-0">Application characteristics</h6>
          <small v-if="activeApplication" class="position-absolute text-right right-corner">Job id: {{ activeApplication.job_id }}, Step id: {{ activeApplication.step_id }}</small>
          <div class="d-flex flex-column position-absolute left-corner w-75">
            <button class="btn btn-primary btn-sm w-25" @click="advancedCharacteristics=!advancedCharacteristics">{{advancedCharacteristics ? "Advanced":"Simple"}}</button>
            <div class="px-1 text-start" v-show="!advancedCharacteristics">All below metrics are averages over all nodes, click on Advanced to get a detailed overview.</div>
          </div> 
          <div v-if="!horizontalBarData" class="d-flex justify-content-center align-items-center flex-column h-100">
            <strong v-if="activeApplication"> No application characteristics available for the selected application! </strong>
            <strong v-else> No application selected! </strong>
          </div>
          <div class="d-flex w-100 h-100 justify-content-start align-items-center flex-column" v-else>
            <div class="d-flex w-100 h-100 justify-content-start align-items-center flex-column" v-if="advancedCharacteristics">
              <HeatMapPlot :heat-data="heatData" :legends="[{name:'GBS', range:[0,200], units:undefined}, 
                                                        {name:'CPI', range:[0,6], units:undefined},
                                                        {name:'IO_MBS', range:[0,15000], units:undefined},
                                                        {name:'Gflops', range:[0,21000], units:undefined},
                                                        {name:'DC_power', range:[200,800], units:undefined},
                                                        {name:'PCK_power', range:[100,600], units:undefined}]"
                                                        @on-hover="(tooltipinfo)=>hoverLoopInformation=tooltipinfo" 
                                                        @on-move="(e)=>moveTooltip(e)"
                                                        v-if="heatData.entries.length != 0"/>
              <div class="d-flex justify-content-center align-items-center flex-column h-100" v-else>
                <div class="d-flex justify-content-center align-items-center flex-column" v-if="loopsLoading">
                  <div class="loader"></div>
                  <div>The loop data is currently loading!</div>
                </div>
                <div v-else>
                  This application doesn't have any loop data to visualize.
                </div>
              </div>     
            </div>
            <div class="d-flex w-100 h-100 justify-content-start align-items-center flex-column" v-else>                                                            
              <HorizontalBarPlot :bar-data="horizontalBarData" :axes="[{name:'GBS', range:[0,200], units:undefined}, 
                                                        {name:'CPI', range:[0,6], units:undefined},
                                                        {name:'IO_MBS', range:[0,15000], units:undefined},
                                                        {name:'Gflops', range:[0,21000], units:undefined},
                                                        {name:'DC_power', range:[200,800], units:undefined},
                                                        {name:'PCK_power', range:[100,600], units:undefined}
                                                        ]" v-if="horizontalBarData"/>
            </div>
          </div>
      </div>
    </div>
    <Tooltip :title="'Application information'" :class="[hoverApplicationInformation || hoverLoopInformation ? 'd-flex' : 'd-none']" :toolTipData="hoverApplicationInformation ? hoverApplicationInformation : hoverLoopInformation" :position="tooltipPos"/>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed, ref, ComputedRef, watch, onMounted} from 'vue';
import NormalizedPercentageBar from '@/components/NormalizedPercentageBar.vue';
import ScatterPlot from '@/components/ScatterPlot.vue';
import HorizontalBarPlot from '@/components/HorizontalBarPlot.vue';
import HeatMapPlot from '@/components/HeatMapPlot.vue';
import BarPlot from '@/components/BarPlot.vue';
import Tooltip from '@/components/Tooltip.vue';
import { useStore } from 'vuex'
import { ApplicationInfo } from '../store/modules/EarModule'
import numeral from 'numeral'
import { useRoute } from 'vue-router'
import { partition, timeFormat } from "d3";
import { SYSTEMPARTTIONS } from '@/utils/systemInfo';
import { checkRoles } from '@/utils/keycloakUtils';
import config from '@/config';

const BACKEND_URL = `${config.env.VITE_EAR_BACKEND_ENDPOINT}`;

interface ValueMappingEntry {
  name: string,
  factor: number,
  exceptionMapping: {value:number|string,replacement:string}
  indent: boolean,
  parse(value:string|number|string[]): string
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
  app_id: {
    name: 'Application name',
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
  start_time: {
    name: 'Start time',                
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:false
  },
  total_elapsed_time: {
    name: 'Job/step time (s)',                
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:false
  },
  partition: {
    name: 'Partition',                   
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:false
  }, 
  node_ids: {
    name: 'Architecture',                   
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:false,
    parse: (value:string[])=>{
      let partition = value[0].slice(0,3)
      let node_nr = value[0].slice(3)
      let architecture = Object.keys(SYSTEMPARTTIONS[partition]).find((arch)=>node_nr > SYSTEMPARTTIONS[partition][arch][0] && node_nr < SYSTEMPARTTIONS[partition][arch][1])
      return architecture
    }
  }, 
  nrOfNodes: {
    name: 'Number of nodes',         
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:false
  },
  total_node_time: {
    name: 'Total accumulated time (s)',   
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:true, 
  }, 
  avg_gflops_per_watt: {
    name: 'Average efficiency (GFLOP/Watt)',   
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:true, 
  }, 
  avg_gflops_per_joule: {
    name: 'Average efficiency (GFLOP/J)',   
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:true,  
  }, 
  avg_dc_power: {
    name: 'Average dc power (W)',    
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:true, 
  }, 
  avg_intensity: {
    name: 'Average intensity (FLOPS/Byte)',        
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:true,
  }, 
  avg_gflops_per_second: {
    name: 'Average performance (GFLOP/s)', 
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:true,
  },  
  avg_frequency:{
    name: 'Average frequency (Ghz)', 
    factor:1000000, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:true,
  }, 
  avg_gbs: {
    name: 'Average data rate (GB/s)',
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:true,
  }, 
  total_energy_j: {
    name: 'Total energy in Joule (J)',     
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:true
  }, 
  total_energy_kwh: {
    name: 'Total energy in kWh (kWh)',     
    factor:1, 
    exceptionMapping:{value:undefined, replacement:'undefined'}, 
    indent:true
  }, 
  threshold: {
    name: 'Threshold',               
    factor:1, 
    exceptionMapping:{value:-1, replacement:'N/A'}, 
    indent:false
  },  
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
    ScatterPlot,
    HorizontalBarPlot,
    HeatMapPlot,
    Tooltip,
    BarPlot
  },
  setup(){
    const store = useStore()

    const route = useRoute()

    const dynamicIcons = ref<{[key:string]:string}>({
      'House holds': new URL('../assets/household.svg',import.meta.url).href,
      'Electric car distance': new URL('../assets/electric-car.svg',import.meta.url).href,
      'Solar panel area': new URL('../assets/solar-panel.svg',import.meta.url).href,
    })

    const isAdvisor = computed(()=>{
      return checkRoles(store.state.roles, ['advisor']) || config.env.VITE_DISABLEAUTH
    })

    const ids = ref();
    const username = ref();
    const queryLimit = ref(100);
    const startDate = ref();
    const endDate = ref();

    const advancedCharacteristics = ref(false);

    const backendurl = ref(BACKEND_URL);

    const applicationData = computed(() => {
      return store.state.ear.applicationData
    })

    const loopData = computed(() => {
      return store.state.ear.loopData
    })

    const activeApplication = computed(()=> {
      return applicationData.value.find((a)=>a.sig_id == store.state.ear.activeApplication) 
    })

    const hoverApplication = computed(()=> {
      return applicationData.value.find((a)=>a.sig_id == store.state.ear.hoverApplication) 
    })

    const consumptionEquivalents = computed(()=> {
      let ce = applicationData.value.length != 0 && activeApplication.value ? applicationData.value.find((app: ApplicationInfo)=>app.job_id == activeApplication.value.job_id && app.step_id == activeApplication.value.step_id).consumption_equivalents : []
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

    const graphData = computed(() => {
      let gd = [];
      if(applicationData.value.length!=0){
        gd = applicationData.value.map((appinfo: ApplicationInfo)=>{
          return { 'name':appinfo.sig_id, 'time':new Date(Number(appinfo.start_time)*1000), 'value': appinfo.total_energy_kwh, 'metaData':appinfo }    
        }).filter(gde=>gde.value)
      }
      return gd;
    })

    const barData = computed(() => {
      let bd = [];
      if(applicationData.value.length!=0){
        bd = applicationData.value.map((appinfo: ApplicationInfo)=>{
          return { 'name':appinfo.sig_id, 
                   'label':new Date(Number(appinfo.start_time)*1000), 
                   'value': appinfo.total_energy_kwh,
                   'type':appinfo.partition}    
        })
        .filter(bde=>bde.value)
        .sort((a:any,b:any)=>{
          return a.label < b.label ? -1 : 
                 a.label > b.label ? 1 : 0;
        })
      }
      return bd;
    })

    const percentageData = computed(() => {
      if(activeApplication.value){
        let app = applicationData.value.find(app=>app.sig_id == activeApplication.value.sig_id)
        return app && !(app.total_pck_power == 0 
                          && app.total_gpu_power == 0 
                          && app.total_dram_power == 0 
                          && app.total_other_power == 0 
                          && app.total_dc_power == 0) ? {'cpu':app.total_pck_power/app.total_dc_power, 
                        'gpu':app.total_gpu_power/app.total_dc_power, 
                        'ram':app.total_dram_power/app.total_dc_power, 
                        'other':app.total_other_power/app.total_dc_power} : undefined;
      }
      else{
        return undefined;
      }
    })

    const performanceRoofLineData = computed(() => {
      return Object.freeze(store.state.ear.applicationData.map((d : ApplicationInfo)=>{
        return {'name':d.sig_id, 'x':d.avg_intensity, 'x-std': d.std_intensity, 'y':d.avg_gflops_per_second, 'y-std': d.std_gflops_per_second, 'metaData': d}
      }));
    })

    const horizontalBarData = computed(() => {
      let horBarData = undefined
      if(activeApplication.value){
        let app = applicationData.value.find((d:ApplicationInfo)=>d.sig_id==activeApplication.value.sig_id)
        // ADD GIGAFLOPS, GBS, IO_MBS, GFLOPS/WATT
        horBarData = [
              {name:"CPI",value:app.avg_cpi},
              {name:"GBS",value:app.avg_gbs},
              {name:"IO_MBS",value:app.avg_io},
              {name:"Gflops",value:app.avg_gflops_per_second},
              {name:"DC_power",value:app.avg_dc_power},
              {name:"PCK_power",value:app.avg_pck_power},
            ]
      }
      return horBarData;
    })



    const heatData = computed(() => {
      let hd = {
        entries:[],
        loopRange:[],
        nodeRange:[],
        metricRange:[]
      };
      let metrics : Array<string> = [
          'CPI',
          'GBS',
          'IO_MBS',
          'Gflops',
          'DC_power',
          'PCK_power'
        ]
      if(loopData.value.length != 0){
        let uniqueLoops = new Set<number>()
        let uniqueNodes = new Set<string>()
        loopData.value.forEach((loop)=>{
          uniqueLoops.add(Number(loop.total_iterations))
          uniqueNodes.add(loop.node_id) 
        })

        let loopRange = Array.from(uniqueLoops)
        let nodeRange = Array.from(uniqueNodes)

        loopRange.sort((a,b)=>a-b)
        nodeRange.sort((a,b)=>Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]))

        if(loopRange.length != 1){
          loopRange = [loopRange[0], loopRange[loopRange.length-1]+(loopRange[loopRange.length-1]-loopRange[loopRange.length-2])]
        }
        else{
          loopRange = [loopRange[0], loopRange[0]+10]
        }
        

        hd.entries = metrics.map((metric)=>{
          return nodeRange.map((node)=>{
            return []
          })
        })

        // make it based on proportion of total time

        loopData.value.forEach((loop)=>{
          let nodeIndex = nodeRange.indexOf(loop.node_id)  
    
          metrics.forEach((metric)=>{
            let metricIndex = metrics.indexOf(metric)  
            hd.entries[metricIndex][nodeIndex].push({
              node : loop.node_id,
              metric : metric,
              value : loop[metric],
              timeStamp : loop.total_iterations,
            })
          })
        })

        hd.entries.forEach((metric)=>metric.forEach((node)=>node.sort((a,b)=>a-b)))

        hd.loopRange = loopRange
        hd.nodeRange = nodeRange
        hd.metricRange = metrics
      }
      return hd;
    })

    const hoverLoopInformation = ref<string | undefined>(undefined);

    const tooltipPos = computed(() => {
      return store.state.ear.tooltipPos
    })

    const loopsLoading = computed(() => {
      return store.state.ear.loopsLoading
    })

    const appsLoading = computed(() => {
      return store.state.ear.appsLoading
    })

    function submitQuery(){
      store.commit('ear/SET_LOOP_DATA',[])
      store.commit('ear/SET_APPLICATION_DATA',[])
      let idsArr : string[] = ids.value?.length == 0 ? undefined : ids.value?.split(',')
      store.dispatch('ear/get_applicationData', {
        'queryData':{
          'user':isAdvisor.value ? username.value?.length == 0 ? undefined : username.value : undefined, 
          'ids':idsArr, 
          'queryLimit':queryLimit.value, 
          'dateRange': {
            'start':startDate.value, 
            'end':endDate.value, 
          }
        }
      })
    }

    onMounted(() => {
      store.commit('ear/SET_LOOP_DATA',[])
      store.commit('ear/SET_APPLICATION_DATA',[])

      let query = {
          'queryLimit': queryLimit.value,
        }

      // Advisors can query without user name, so username needs to be given.
      if(isAdvisor.value){
        username.value = store.state.userId;
        query['user'] = store.state.userId;
      }

      if(!config.env.VITE_DISABLEAUTH){
        store.dispatch('ear/get_applicationData', {
          'queryData':query
        })
      }
    })    

    const hoverApplicationInformation = computed(()=> {
      return formatApplicationInformation(hoverApplication.value)
    })

    const activeApplicationInformation = computed(()=> {
      return formatApplicationInformation(activeApplication.value)
    })

    function formatApplicationInformation(app){
      let formattedApplicationData = null;
      if(app){
        let sig_id = app.sig_id
        formattedApplicationData = {}
        let appd = applicationData.value.find((d:ApplicationInfo)=>d.sig_id==sig_id)

        Object.entries(userFaceValueUnitMapping).forEach(([key, mapping])=>{
          if(appd && appd[key] != null){
            formattedApplicationData[mapping.name] = {'text': appd[key] == mapping.exceptionMapping.value ? mapping.exceptionMapping.replacement : 
                                         key == 'start_time' ? timeFormat("%Y-%m-%d %H:%M:%S")(new Date(Number(appd[key])*1000)) :
                                         typeof appd[key] == 'number' ? numeral(appd[key]/mapping.factor).format('0.[000]') :
                                         (mapping as ValueMappingEntry).parse != undefined ? (mapping as ValueMappingEntry).parse(appd[key]) :
                                         appd[key],
                                 'indent': mapping.indent}

          }
        })
      }
      return formattedApplicationData   
    }

    function setActive(value){
      store.commit("ear/SET_ACTIVE_APPLICATION", value)
      if(value){
        store.commit('ear/SET_LOOP_DATA',[])
        store.dispatch('ear/get_loopData', {'job_id': activeApplication.value.job_id, 'step_id': activeApplication.value.step_id})
      }
      else{
        store.commit('ear/SET_LOOP_DATA',[])
      }
    }

    function setHover(value){
      store.commit("ear/SET_HOVER_APPLICATION", value)
    }

    function moveTooltip(e){
      store.commit("ear/SET_TOOLTIP_POS", [e.pageX, e.pageY])
    }

    return{
        dynamicIcons,
        isAdvisor,
        applicationData,
        submitQuery,
        ids,
        username,
        queryLimit,
        startDate,
        endDate,
        graphData,
        barData,
        activeApplication,
        hoverApplication,
        consumptionEquivalents,
        percentageData,
        performanceRoofLineData,
        horizontalBarData,
        heatData,
        hoverApplicationInformation,
        activeApplicationInformation,
        tooltipPos,
        backendurl,
        setActive,
        setHover,
        moveTooltip,
        advancedCharacteristics,
        hoverLoopInformation,
        appsLoading,
        loopsLoading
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
  font-size:0.8rem!important;
}

.plot-text-legend {
  font-size:0.8rem!important; 
}

.h-small {
  height: 2.5vh!important;
}

.right-corner {
  top:0.1rem;
  right:0.3rem;
}

.left-corner {
  top:0.3rem;
  left:0.3rem;
}

.w-70 {
  width: 70% !important;
  max-width: 70% !important; 
}

.vh-10 {
  height: 10vh !important;
  max-height: 10vh !important;
}

.vh-15 {
  height: 15vh !important;
  max-height: 15vh !important;
}

.vh-16 {
  height: 16vh !important;
  max-height: 16vh !important;
}

.mh-20 {
  max-height: 20vh !important;
}

.vh-34 {
  height: 34vh !important;
  max-height: 34vh !important;
}

.vh-60 {
  height: 60vh !important;
  max-height: 60vh !important;
}

.vh-50 {
  height: 50vh !important;
  max-height: 50vh !important;
}

.bottom-right {
  bottom: 1rem;
  right: 1rem;
}

.add-y-scroll-only {
    overflow-x:hidden!important;    
  overflow-y:auto!important;  
}

.p-shadow-fix-1{
  margin: -0.5rem;
  padding: 0.75rem;
}

.button {
  cursor: pointer;
  font-weight: 400;
  text-align: center;
  vertical-align: middle;
  user-select: none;
  border: 1px solid #007bff;
  border-radius: .25rem;
  padding: .375rem .75rem;
}

.button.active {
  background-color: #007bff;
  color: #fff;
}

/* HTML: <div class="loader"></div> */
.loader {
  width: 50px;
  padding: 8px;
  aspect-ratio: 1;
  border-radius: 50%;
  background: #25b09b;
  --_m: 
    conic-gradient(#0000 10%,#000),
    linear-gradient(#000 0 0) content-box;
  -webkit-mask: var(--_m);
          mask: var(--_m);
  -webkit-mask-composite: source-out;
          mask-composite: subtract;
  animation: l3 1s infinite linear;
}
@keyframes l3 {to{transform: rotate(1turn)}}

.blocked {
  background-image: repeating-linear-gradient(
    -45deg,
    transparent 0 20px,
    rgba(192,192,192,0.4) 20px 60px
  );
}

</style>
