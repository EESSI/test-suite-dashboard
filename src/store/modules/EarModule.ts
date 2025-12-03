import { checkRoles } from "@/utils/keycloakUtils";
import { DeepReadonly } from "vue";
import { useKeycloak } from "@dsb-norge/vue-keycloak-js";
import config from "@/config";

interface ConsumptionEquivalentsInfo {
    icon: string,
    source: string,
    tooltip: string,
    type: string,
    value: number
}

interface ApplicationInfo {
  app_id: string,
  consumption_equivalents: ConsumptionEquivalentsInfo[], 
  job_id: number, 
  step_id: number,
  sig_id: number,
  start_time: number,
  policy: string, 
  procs: number, 
  threshold: number, 
  time: number,
  avg_cpi: number,
  avg_dc_power: number,
  avg_dram_power: number,
  avg_frequency: number,
  avg_gbs: number,
  avg_io: number,
  avg_intensity: number,
  avg_gflops_per_second: number,
  avg_gflops_per_joule: number,
  std_gbs: number,
  std_intensity: number,
  std_gflops_per_second: number,
  std_gflops_per_joule: number,
  avg_gflops_per_watt: number,
  avg_other_power: number,
  avg_pck_power: number,
  avg_time: number,
  partition: string,
  node_ids: string,
  nrOfNodes: number,
  total_dc_power:number,
  total_dram_power:number,
  total_energy_j:number,
  total_energy_kwh:number,
  total_gbs:number,
  total_gflops:number,
  total_gpu_power:number,
  total_other_power:number,
  total_pck_power:number,
} 

interface SignatureData{
  CPI: number,
  DC_power: number,
  DRAM_power: number,
  EDP: number,
  FLOPS1: number,
  FLOPS2: number,
  FLOPS3: number,
  FLOPS4: number,
  FLOPS5: number,
  FLOPS6: number,
  FLOPS7: number,
  FLOPS8: number,
  GBS: number,
  Gflops: number,
  IO_MBS: number,
  L1_misses: number,
  L2_misses: number,
  L3_misses: number,
  PCK_power: number,
  TPI: number,
  avg_f: number,
  avg_imc_f: number,
  cycles: number,
  def_f: number,
  id: number,
  instructions: number,
  max_GPU_sig_id: number,
  min_GPU_sig_id: number,
  perc_MPI: number,
  time: number,
}

interface LoopData extends SignatureData{
  job_id: number, 
  step_id: number,
  node_id: number,
  signature_id: number,
  event: number,
  size: number,
  total_iterations: number,
  level: number,
} 

interface Query {
    ids: string[]
}

interface EarState {
  applicationData: Array<ApplicationInfo>,
  loopData: Array<LoopData>,
  currentQuery: Query,
  activeApplication: ApplicationInfo,
  hoverApplication: ApplicationInfo,
  tooltipPos: Array<number>,
  appsLoading: boolean,
  loopsLoading: boolean,
}

const BACKEND_URL = `${config.env.VITE_EAR_BACKEND_ENDPOINT}`; 

let keycloak;
if(!import.meta.env.SSR && typeof window !== 'undefined'){
  //const { useKeycloak } = await import('@dsb-norge/vue-keycloak-js')
  keycloak = useKeycloak()
}
else{
  console.log('not importing keycloak in nodejs server')
}

export default {
    namespaced: true,
    state: (): EarState => ({
      applicationData: new Array<ApplicationInfo>(),
      loopData: new Array<LoopData>(),
      currentQuery: { ids:[] } as Query,
      activeApplication: undefined,
      hoverApplication: undefined,
      tooltipPos: [0,0],
      appsLoading: false,
      loopsLoading: false,
    }),
    mutations: {
      SET_APPLICATION_DATA(state, payload: Array<ApplicationInfo>){
        state.applicationData = Object.freeze(payload);
      },
      SET_LOOP_DATA(state, payload: Array<LoopData>){
        state.loopData = Object.freeze(payload);
      },
      SET_CURRENT_QUERY(state, payload: Query){
        state.currentQuery = payload;
      },
      SET_ACTIVE_APPLICATION(state, payload: string){
        state.activeApplication = payload;
      },
      SET_HOVER_APPLICATION(state, payload: string){
        state.hoverApplication = payload;
      },
      SET_TOOLTIP_POS(state, payload: Array<number>){
        state.tooltipPos = payload;
      },
      SET_LOOPS_LOADING(state, loopsLoading){
        state.loopsLoading = loopsLoading
      },
      SET_APPS_LOADING(state, appsLoading){
        state.appsLoading = appsLoading
      }
    },
    actions: {
      get_applicationData({commit, state, rootState}, {queryData}){
          commit('SET_APPS_LOADING', true)
          
          // Format time to Unix time
          if(queryData.dateRange){
            if(queryData.dateRange.start){
              queryData.dateRange.start = Math.floor(new Date(queryData.dateRange.start).getTime() / 1000)
            }
            if(queryData.dateRange.end){
              queryData.dateRange.end = Math.floor(new Date(queryData.dateRange.end).getTime() / 1000)
            }
          }
          
          // remove user from query when user is not an advisor
          if((queryData.user && !checkRoles(rootState.roles, ['advisor']) && !config.env.VITE_DISABLEAUTH)){
            delete queryData.user
          }

          return fetch(`${BACKEND_URL}/application-stats`, { 
                method: 'POST',
                body: JSON.stringify(queryData),
                headers: {
                    "Content-type": "application/json; charset=UTF-8",
                    "Authorization": keycloak ? `Bearer ${keycloak?.token}` : ''
                },
            })
            .then((response) => {
              if(response.ok){
                return response.json();
              }
              else{
                throw new Error(`Server responded with ${response.statusText}..`)
              }
            })
            .then((applicationData: ApplicationInfo[])=>{
                commit('SET_APPLICATION_DATA', applicationData)
                commit('SET_LOOP_DATA',[])
                return applicationData
            })
            .finally(()=>{
              commit('SET_APPS_LOADING', false)
            })
      },
      get_loopData({commit, state}, {job_id, step_id}){
        commit('SET_LOOPS_LOADING', true)
        return fetch(`${BACKEND_URL}/application-loops`, { 
              method: 'POST',
              body: JSON.stringify({'job_id':job_id, 'step_id':step_id}),
              headers: {
                  "Content-type": "application/json; charset=UTF-8",
                  "Authorization": keycloak ? `Bearer ${keycloak?.token}` : ''
              },
          })
          .then((response) => {
            if(response.ok){
              return response.json();
            }
            else{
              throw new Error(`Server responded with ${response.statusText}..`)
            }
          })
          .then((loopData: LoopData[])=>{
              commit('SET_LOOP_DATA', loopData)
              return loopData
          })
          .finally(()=>{
            commit('SET_LOOPS_LOADING', false)
          })
      },
    }
}
export {type EarState, type ApplicationInfo, type Query}