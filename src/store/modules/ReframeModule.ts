import * as d3 from "d3";

interface ReframeItem {
  doc_count: number,
  key: string,
  name: string,
  url: string
}

/*
interface ReframeItems {
  current_url: string,
  parent_url: string,
  size: number,
  tests: ReframeItem[]
}
*/

interface ParamConfig {
  query: string
}

interface ReframeParamConfigs{
  current_url: string,
  doc_count: number,
  parameter_config: ParamConfig[],
  parent_url: string,
}

interface Record{
  __system: string,
  __toolchain: string,
  __variable: string,
  id: number,
  pv_name: string,
  pv_reference: number,
  pv_thres_lower: string,
  pv_thres_upper: string,
  pv_unit: string,
  pv_value: string,
  timestamp: string,
}

interface Parameter {
  key: string,
  values: string[]
}

interface ReframeState {
  groups: ReframeItem[],
  tests: ReframeItem[],
  systems: ReframeItem[],
  toolchains: string[],
  variables: string[],
  parameters: Parameter[], 
  paramConfigs: ReframeParamConfigs,
  fetchingData: boolean,
  currentQuery: string,
  currentRecords: Record[],
}

const REFRAME_API_URL = `${process.env.VUE_APP_REFRAME_API_URL}`;
const INT_PARAMETERS = ['tp_array_size', 'tp_messagesize', 'tp_N', 'tp_nnodes', 'tp_num_subdomains', 'tp_omp_threads', 'tp_size']
const parse_timestamp = d3.utcParse("%Y-%m-%dT%H:%M:%S")

export default {
    namespaced: true,
    state: (): ReframeState => ({
      groups: [],
      tests: [],
      systems: [],
      toolchains: [],
      variables: [],
      parameters: [],
      paramConfigs: null,
      fetchingData: false,
      currentQuery: '',
      currentRecords: [],
    }),
    mutations: {
      SET_GROUPS(state, payload: ReframeItem[]){
        state.groups = payload;
      },
      SET_TESTS(state, payload: ReframeItem[]){
        state.tests = payload;
      },
      SET_SYSTEMS(state, payload: ReframeItem[]){
        state.systems = payload;
      },
      SET_TOOLCHAINS(state, payload: string[]){
        state.toolchains = payload;
      },
      SET_VARIABLES(state, payload: ReframeItem[]){
        state.variables = payload;
      },
      SET_PARAMETERS(state, payload: Parameter[]){
        state.parameters = payload;
      },
      SET_PARAMCONFIGS(state, payload: ReframeParamConfigs){
        state.parameterConfigs = payload;
      },
      SET_FETCHING_DATA(state, payload: boolean){
        state.fetchingData = payload;
      },
      SET_CURRENT_QUERY(state, payload: string){
        state.currentQuery = payload;
      },
      SET_CURRENT_RECORDS(state, payload: Record[]){
        state.currentRecords = payload;
      },
    },
    actions: {
      apiGetQuery({commit},{url}){
        return fetch(url, { 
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
                  throw new Error(`API responded with ${response.statusText}..`)
                }
              })
              
      },
      get_groups({commit, dispatch}){
        commit('SET_FETCHING_DATA', true)
        return dispatch('apiGetQuery', {'url':`${REFRAME_API_URL}/tests`})
          .then((responseData: any)=>{
              commit('SET_GROUPS', responseData.tests.tests)
          })
          .finally(()=>{
            commit('SET_FETCHING_DATA', false)
          })
      },
      get_tests({commit, dispatch},{group}){
        commit('SET_FETCHING_DATA', true)
        return dispatch('apiGetQuery', {'url':`${REFRAME_API_URL}/tests/${group}`})
          .then((responseData: any)=>{
              commit('SET_TESTS', responseData.tests.tests)
          })
          .finally(()=>{
            commit('SET_FETCHING_DATA', false)
          })
      },
      /*
      get_systems({commit, dispatch},{group,test}){
        commit('SET_FETCHING_DATA', true)
        return dispatch('apiGetQuery', {'url':`${REFRAME_API_URL}/tests/${group}/${test}`})
          .then((responseData: any)=>{
              commit('SET_SYSTEMS', responseData.tests.tests)
          })
          .finally(()=>{
            commit('SET_FETCHING_DATA', false)
          })
      },
      */
      /*
      get_toolchains({commit, dispatch},{group,test,system}){
        commit('SET_FETCHING_DATA', true)
        return dispatch('apiGetQuery', {'url':`${REFRAME_API_URL}/tests/${group}/${test}/${system}`})
          .then((responseData: any)=>{
              commit('SET_TOOLCHAINS', responseData.tests.tests)
          })
          .finally(()=>{
            commit('SET_FETCHING_DATA', false)
          })
      },
      */
      /*
      get_variables({commit, dispatch},{group,test,system,toolchain}){
        commit('SET_FETCHING_DATA', true)
        return dispatch('apiGetQuery', {'url':`${REFRAME_API_URL}/tests/${group}/${test}/${system}/${toolchain}`})
          .then((responseData: any)=>{
              commit('SET_VARIABLES', responseData.tests.tests)
          })
          .finally(()=>{
            commit('SET_FETCHING_DATA', false)
          })
      },
      */
      get_parameters({commit, dispatch},{group,test}){
        commit('SET_FETCHING_DATA', true)
        return dispatch('apiGetQuery', {'url':`${REFRAME_API_URL}/tests/${group}/${test}/_params`})
          .then((responseData: any)=>{
              commit('SET_PARAMCONFIGS', responseData)
              const occuringParams = {}
              responseData.parameter_config.forEach((paramConfig)=>{
                Object.keys(paramConfig).forEach((key : string)=>{
                  if(key!='query'){
                    if(!(key in occuringParams)){
                      occuringParams[key] = new Set()
                    }
                    occuringParams[key].add(paramConfig[key])
                  }
                })
              })
              const params = []
              Object.keys(occuringParams).forEach((key) => {
                let values = Array.from(occuringParams[key].values());
                if (INT_PARAMETERS.includes(key))
                {
                    values = values.map(v => parseInt(v as string));
                    values.sort((a,b) => (a as number) - (b as number));
                }
                params.push({"key" : key, "values" : values})
              })
              commit('SET_PARAMETERS', params)
          })
          .finally(()=>{
            commit('SET_FETCHING_DATA', false)
          })
      },
      get_record_aggregation({commit, dispatch},{group, test}){
        commit('SET_FETCHING_DATA', true)
        return dispatch('apiGetQuery', {'url':`${REFRAME_API_URL}/tests/${group}/${test}`})
          .then((systemResponseData: any)=>{
            const systems = systemResponseData.tests.tests;
            systems.forEach(e => {
              e.key = decodeURIComponent(e.key);
            });
            commit('SET_SYSTEMS', systems)
            return Promise.all(systems.map((system)=>{
                return new Promise((res)=>{ // Small time out promise to solve api backend problems 
                  setTimeout(()=>res(dispatch('apiGetQuery', {'url':`${system.url}`})),200)
                })
              }))
          })
          .then((toolchainResponseData: any)=>{
            return Promise.all(toolchainResponseData.reduce((acc, d, i)=>{
                const toolchains = d.tests.tests
                const occuringToolchains = new Set()
                toolchains.forEach((toolchain)=>occuringToolchains.add(toolchain.key))
                commit('SET_TOOLCHAINS', Array.from(occuringToolchains.values()))
                const variablePromises = toolchains.map((toolchain)=>{
                  return dispatch('apiGetQuery', {'url':`${toolchain.url}`})
                })
                return acc.concat(variablePromises)
              },[]))
          })
          .then((variableResponseData: any)=>{
            return Promise.all(variableResponseData.reduce((acc, d, i)=>{
                const variables = d.tests.tests
                const occuringVariables = new Set()
                variables.forEach((variable)=>occuringVariables.add(variable.key))
                commit('SET_VARIABLES', Array.from(occuringVariables.values()))
                const recordPromises = variables.map((variable)=>{
                  return dispatch('apiGetQuery', {'url':`${variable.url}/_timeseries`})
                })
                return acc.concat(recordPromises)
              },[]))
          })
          .then((recordResponseData: any)=>{
            const records = []
            recordResponseData.forEach((timeseries)=>{
              records.push(timeseries.timeseries.map((record) => {
                // XXX is timeseries.prefvar ever set in the API results?
                const r = {...record, ...{'__system':timeseries.system, '__toolchain':timeseries.environment, '__variable':timeseries.prefvar}}
                // String to Date
                r.timestamp = parse_timestamp(r.timestamp)
                // Convert string to int
                INT_PARAMETERS.forEach(varname => {
                    if (varname in r)
                        r[varname] = parseInt(r[varname]);
                })
                return r
              }))
            })
            commit('SET_CURRENT_RECORDS', records.flat(1))
          })
          .finally(()=>{
            commit('SET_FETCHING_DATA', false)
          })
      }
    },
}

export {ReframeState, ReframeItem, Record, Parameter}