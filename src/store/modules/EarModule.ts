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
  avg_gflops_per_watt: number,
  avg_other_power: number,
  avg_pck_power: number,
  avg_time: number,
  node_type: string,
  nodes: number,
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

interface ApplicationRoofData {
  job_id: number,
  step_id: number,
  node_type: number,
  nodes: number,
  avg_gbs: number,
  avg_intensity: number,
  avg_gflops_per_second: number,
  avg_gflops_per_joule: number,
  std_gbs: number,
  std_intensity: number,
  std_gflops_per_second: number,
  std_gflops_per_joule: number,
  owned: boolean,
}

interface Query {
    ids: string[]
}

interface EarState {
  applicationData: Array<ApplicationInfo>,
  currentQuery: Query,
  activeApplication: ApplicationRoofData,
  hoverApplication: ApplicationRoofData,
  roofLineData: Array<ApplicationRoofData>,
  tooltipPos: Array<number>,
}

const BACKEND_URL = `${process.env.VUE_APP_EAR_BACKEND_URL}`; 

export default {
    namespaced: true,
    state: (): EarState => ({
      applicationData: new Array<ApplicationInfo>(),
      currentQuery: { ids:[] } as Query,
      activeApplication: undefined,
      hoverApplication: undefined,
      roofLineData: new Array<ApplicationRoofData>(),
      tooltipPos: [0,0]
    }),
    mutations: {
      SET_APPLICATION_DATA(state, payload: Array<ApplicationInfo>){
        state.applicationData = payload;

        state.roofLineData.forEach((dr)=>{
          dr.owned = state.applicationData.find((dj)=>dr.job_id==dj.job_id) ? true : false;
        })
      },
      SET_CURRENT_QUERY(state, payload: Query){
        state.currentQuery = payload;
      },
      SET_ACTIVE_APPLICATION(state, payload: ApplicationRoofData){
        state.activeApplication = payload;
      },
      SET_HOVER_APPLICATION(state, payload: ApplicationRoofData){
        state.hoverApplication = payload;
      },
      SET_ROOFLINE_DATA(state, payload: Array<ApplicationRoofData>){
        state.roofLineData = payload;
      },
      SET_TOOLTIP_POS(state, payload: Array<number>){
        payload[1] += 18; // slight offset in the y-axis to not have mouse over lap
        state.tooltipPos = payload;
      },
    },
    actions: {
      get_applicationData({commit, state}, {queryData}){
          return fetch(`${BACKEND_URL}/application-stats`, { 
                method: 'POST',
                body: JSON.stringify(queryData),
                headers: {
                    "Content-type": "application/json; charset=UTF-8"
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
                return applicationData
            })
      },
      get_roofline_data({commit}){
        return fetch(`${BACKEND_URL}/roofline-data`, { 
                method: 'GET',
                headers: {
                    "Content-type": "application/json; charset=UTF-8"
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
            .then((rooflinedata: ApplicationRoofData[])=>{
                commit('SET_ROOFLINE_DATA', rooflinedata)
                return rooflinedata
            })
      }
    }
}
export {EarState, ApplicationInfo, ApplicationRoofData, Query}