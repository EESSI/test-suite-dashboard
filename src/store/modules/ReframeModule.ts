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
  system: string,
  toolchain: string,
  variable: string,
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
              // XXX parse parameter_types and store them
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
      // XXX stuck on https://git.ia.surfsara.nl/visalisation/hpc-dashboards/reframe-api/-/issues/14, not getting
      // all pv_value's with this higher level API
      get_record_aggregation({commit, dispatch},{group, test}){
        commit('SET_FETCHING_DATA', true)
        return dispatch('apiGetQuery', {'url':`${REFRAME_API_URL}/tests/${group}/${test}/_timeseries`})
          .then((recordResponseData: any)=>{
            const records = []
            const occuringSystems = new Set()
            const occuringToolchains = new Set()
            const occuringVariables = new Set()

            recordResponseData.timeseries.forEach((record)=>{
                // XXX is timeseries.prefvar ever set in the API results?
                const r = record;
                // String to Date
                r.timestamp = parse_timestamp(r.timestamp)
                // Convert string to int
                INT_PARAMETERS.forEach(varname => {
                    if (varname in r)
                        r[varname] = parseInt(r[varname]);
                })
                occuringSystems.add(decodeURIComponent(r.system))
                occuringToolchains.add(r.environment)
                occuringVariables.add(r.pv_name)
                records.push(r)
            })
            commit('SET_CURRENT_RECORDS', records)

            commit('SET_SYSTEMS', Array.from(occuringSystems.values()))
            commit('SET_TOOLCHAINS', Array.from(occuringToolchains.values()))
            commit('SET_VARIABLES', Array.from(occuringVariables.values()))
          })
          .finally(()=>{
            commit('SET_FETCHING_DATA', false)
          })
      }
    },
}

export {ReframeState, ReframeItem, Record, Parameter}