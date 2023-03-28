interface NodeInfo {
    avg_f: number,
    avg_gpu_power: number,
    cpi: number,
    cycles: number,
    dc_power: number,
    def_f: number,
    energy: number,
    gbs: number,
    gflops: number,
    instructions: number,
    node: string,
    time: number,
    tpi: number
}

interface StepInfo {
    energy: number,
    node_data: NodeInfo[],
    step: string,
    total_energy_j: number, 
    total_step_cpi: number, 
    total_step_dc_power: number, 
    total_step_dram_power: number, 
    total_step_energy_j: number, 
    total_step_energy_kwh: number, 
    total_step_gbs: number, 
    total_step_glops: number, 
    total_step_gpu_power: number, 
    total_step_other_power: number, 
    total_step_pck_power: number,
    avg_cpi_per_node: number, 
    avg_dc_power_per_node: number, 
    avg_dram_power_per_node: number, 
    avg_gbs_per_node: number, 
    avg_gflops_per_watt: number, 
    avg_gpu_power_per_node: number, 
    avg_other_power_per_node: number, 
    avg_pck_power_per_node: number, 
}

interface ConsumptionEquivalentsInfo {
    icon: string,
    source: string,
    tooltip: string,
    type: string,
    value: number
}

interface SlurmInfo {
    AllocCPUS: string,
    AllocTRES: string,
    AveCPU: string,
    AveCPUFreq: string,
    AveDiskRead: string,
    AveDiskWrite: string,
    AvePages: string,
    AveRSS: string,
    AveVMSize: string,
    ConsumedEnergy: string,
    Elapsed: string,
    ExitCode: string,
    JobID: string,
    JobIDRaw: string,
    JobName: string,
    MaxDiskRead: string,
    MaxDiskReadNode: string,
    MaxDiskReadTask: string,
    MaxDiskWrite: string,
    MaxDiskWriteNode: string,
    MaxDiskWriteTask: string,
    MaxPages: string,
    MaxPagesNode: string,
    MaxPagesTask: string,
    MaxRSS: string,
    MaxRSSNode: string,
    MaxRSSTask: string,
    MaxVMSize: string,
    MaxVMSizeNode: string,
    MaxVMSizeTask: string,
    MinCPU: string,
    MinCPUNode: string,
    MinCPUTask: string,
    NTasks: string,
    Partition: string,
    ReqCPUFreqGov: string,
    ReqCPUFreqMax: string,
    ReqCPUFreqMin: string,
    ReqMem: string,
    ReqTRES: string,
    State: string,
    TRESUsageInAve: string,
    TRESUsageInMax: string,
    TRESUsageInMaxNode: string,
    TRESUsageInMaxTask: string,
    TRESUsageInMin: string,
    TRESUsageInMinNode: string,
    TRESUsageInMinTask: string,
    TRESUsageInTot: string,
    TRESUsageOutAve: string,
    TRESUsageOutMax: string,
    TRESUsageOutMaxNode: string,
    TRESUsageOutMaxTask: string,
    TRESUsageOutTot: string,
}

interface ApplicationInfo {
    app_name: string,
    avg_dc_power: number, 
    avg_frequency: number,
    consumption_equivalents: ConsumptionEquivalentsInfo[], 
    energy_j: number,
    energy_kwh: number,
    job_id: number, 
    policy: string, 
    procs: number, 
    slurm_data: SlurmInfo[],
    threshold: number, 
    time: number,
    steps: StepInfo[],
    [key:string]: string | number | StepInfo[] | ConsumptionEquivalentsInfo[] | SlurmInfo[]
} 

interface ApplicationRoofData {
  job_id: number,
  step_id: number,
  node_id: number,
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
export {EarState, ApplicationInfo, StepInfo, NodeInfo, ApplicationRoofData, Query}