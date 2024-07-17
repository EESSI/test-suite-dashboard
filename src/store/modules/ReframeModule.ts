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

interface ReframeStudy {
  name: string,
  startdate: string,
  user: string
}

interface ParamConfig {
  query: string
}

interface ReframeParamConfigs{
  current_url: string,
  doc_count: number,
  parameter_config: ParamConfig[],
  parent_url: string,
}

interface PerformanceVariable {
  name: string,
  reference: number,
  thres_lower: string,
  thres_upper: string,
  unit: string,
  value: string,
}

interface TestParameter {
  name: string,
  value: any,
}

interface Record{
  system: string,
  environment: string,
  variable: string,
  id: number,
  timestamp: string,
  performance_variables: PerformanceVariable[],
  test_parameters: TestParameter[],
  pv_unit: string,
  pv_value: string,
}

interface Parameter {
  key: string,
  type: string,
  values: string[]
}

interface ReframeState {
  groups: ReframeItem[],
  tests: ReframeItem[],
  systems: string[],
  environments: string[],
  software_stacks: string[],
  studies: string[],
  variables: string[],
  parameters: Parameter[], 
  paramConfigs: ReframeParamConfigs,
  fetchingData: boolean,
  currentQuery: string,
  currentRecords: Record[],
}

const REFRAME_API_URL = `${process.env.VUE_APP_REFRAME_API_URL}`;
const INT_PARAMETERS = ['array_size', 'messagesize', 'N', 'nnodes', 'n_processes', 'num_subdomains', 'omp_threads', 'size']
const parse_timestamp = d3.utcParse("%Y-%m-%dT%H:%M:%S")

export default {
    namespaced: true,
    state: (): ReframeState => ({
      groups: [],
      tests: [],
      systems: [],
      environments: [],
      software_stacks: [],
      studies: [],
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
      SET_SYSTEMS(state, payload: string[]){
        state.systems = payload;
      },
      SET_ENVIRONMENTS(state, payload: string[]){
        state.environments = payload;
      },
      SET_SOFTWARE_STACKS(state, payload: string[]) {
        state.software_stacks = payload;
      },
      SET_STUDIES(state, payload: string[]) {
        state.studies = payload;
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
      get_groups({commit, dispatch},{study}){
        commit('SET_FETCHING_DATA', true)
        let url = `${REFRAME_API_URL}/tests`
        if (study) {
            const params = new URLSearchParams({study: study}).toString();
            url += `?${params}`
        }
        return dispatch('apiGetQuery', {'url':url})
          .then((responseData: any)=>{
              commit('SET_GROUPS', responseData.tests.tests)
          })
          .finally(()=>{
            commit('SET_FETCHING_DATA', false)
          })
      },
      get_tests({commit, dispatch},{study, group}){
        commit('SET_FETCHING_DATA', true)
        let url = `${REFRAME_API_URL}/tests/${group}`
        if (study) {
            const params = new URLSearchParams({study: study}).toString();
            url += `?${params}`
        }
        return dispatch('apiGetQuery', {'url':url})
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
      get_environments({commit, dispatch},{group,test,system}){
        commit('SET_FETCHING_DATA', true)
        return dispatch('apiGetQuery', {'url':`${REFRAME_API_URL}/tests/${group}/${test}/${system}`})
          .then((responseData: any)=>{
              commit('SET_ENVIRONMENTS', responseData.tests.tests)
          })
          .finally(()=>{
            commit('SET_FETCHING_DATA', false)
          })
      },
      */
      /*
      get_variables({commit, dispatch},{group,test,system,environment}){
        commit('SET_FETCHING_DATA', true)
        return dispatch('apiGetQuery', {'url':`${REFRAME_API_URL}/tests/${group}/${test}/${system}/${environment}`})
          .then((responseData: any)=>{
              commit('SET_VARIABLES', responseData.tests.tests)
          })
          .finally(()=>{
            commit('SET_FETCHING_DATA', false)
          })
      },
      */
      get_software_stacks({commit, dispatch},{group,test,study}){
        commit('SET_FETCHING_DATA', true)
        let url = `${REFRAME_API_URL}/tests/${group}/${test}/_software_stacks`
        if (study) {
            const params = new URLSearchParams({study: study}).toString();
            url += `?${params}`
        }
        return dispatch('apiGetQuery', {'url':url})
          .then((responseData: any)=>{
              commit('SET_SOFTWARE_STACKS', responseData.software_stacks)
          })
          .finally(()=>{
              commit('SET_FETCHING_DATA', false)
            })
      },
      get_studies({commit, dispatch}){
        commit('SET_FETCHING_DATA', true)
          return dispatch('apiGetQuery', {'url':`${REFRAME_API_URL}/_studies`})
        .then((responseData: any)=>{
          commit('SET_STUDIES', responseData.studies)
        })
        .finally(()=>{
          commit('SET_FETCHING_DATA', false)
        })
      },
      get_parameters({commit, dispatch},{group,test,study}){
        commit('SET_FETCHING_DATA', true)
        let url = `${REFRAME_API_URL}/tests/${group}/${test}/_params`
        if (study) {
            const params = new URLSearchParams({study: study}).toString();
            url += `?${params}`
        }
        return dispatch('apiGetQuery', {'url':url})
          .then((responseData: any)=>{
              commit('SET_PARAMCONFIGS', responseData)
              const occuringParams = {}
              responseData.parameter_config.forEach((paramConfig)=>{
                Object.keys(paramConfig).forEach((key : string)=>{
                  if(key!='query'){
                    // Strip off tp_ prefix
                    const paramname = key.substring(3)
                    if(!(paramname in occuringParams)){
                      occuringParams[paramname] = new Set()
                    }
                    // Keep track of values for this parameter
                    occuringParams[paramname].add(paramConfig[key])
                  }
                })
              })
              const paramTypes = responseData.parameter_types;
              // XXX parse parameter_types and store them
              const params = []
              Object.keys(occuringParams).forEach((key) => {                
                const type = paramTypes["tp_"+key];
                let values = Array.from(occuringParams[key].values());
                if (type == "int")
                {
                    values = values.map(v => parseInt(v as string));
                    values.sort((a,b) => (a as number) - (b as number));
                }
                params.push({"key" : key, "type": type, "values" : values})
              })
              commit('SET_PARAMETERS', params)
          })
          .finally(()=>{
            commit('SET_FETCHING_DATA', false)
          })
      },
      // XXX stuck on https://git.ia.surfsara.nl/visalisation/hpc-dashboards/reframe-api/-/issues/14, not getting
      // all pv_value's with this higher level API
      get_record_aggregation({commit, dispatch},{group, test, study}){
        commit('SET_FETCHING_DATA', true)
        let url = `${REFRAME_API_URL}/tests/${group}/${test}/_timeseries`
        if (study) {
            const params = new URLSearchParams({study: study}).toString();
            url += `?${params}`
        }
        return dispatch('apiGetQuery', {'url':url})
          .then((recordResponseData: any)=>{
            const records = []
            const occuringSystems = new Set()
            const occuringEnvironments = new Set()
            const occuringVariables = new Set()

            recordResponseData.timeseries.forEach((record) => {                
                const r = record;
                // String to Date
                r.timestamp = parse_timestamp(r.timestamp)
                /*
                // Convert string to int
                INT_PARAMETERS.forEach(varname => {
                    if (varname in r)
                        r[varname] = parseInt(r[varname]);
                })
                */
                occuringSystems.add(r.system)
                occuringEnvironments.add(r.environment)
                r.performance_variables.forEach((pv) => {
                    occuringVariables.add(pv.name)    
                })
                records.push(r)
            })
            commit('SET_CURRENT_RECORDS', records)        

            const systems = Array.from(occuringSystems.values())
            const environments = Array.from(occuringEnvironments.values())
            const vars = Array.from(occuringVariables.values())

            systems.sort()
            environments.sort()
            vars.sort()

            commit('SET_SYSTEMS', systems)
            commit('SET_ENVIRONMENTS', environments)
            commit('SET_VARIABLES', vars)
  
          })
          .finally(()=>{
            commit('SET_FETCHING_DATA', false)
          })
      },
      clear_records({commit,dispatch}){
        commit('SET_CURRENT_RECORDS', [])
        commit('SET_SYSTEMS', [])
        commit('SET_ENVIRONMENTS', [])
        commit('SET_VARIABLES', [])
      }
    },
}

export {ReframeState, ReframeItem,  ReframeStudy, Record, Parameter}