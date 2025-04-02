import * as d3 from "d3";

interface ReframeItem {
  doc_count: number,
  key: string,
  name: string,
  url: string
}

interface ReframeStudy {
  name: string,
  startdate: string,
  user: string
}

interface ParameterConfig {
  key: string,
  type: string,
  has_missing: boolean,
  has_null: boolean,
  values: string[]
}

/*
interface ReframeParamConfigs {
  current_url: string,
  doc_count: number,
  parameter_configs: ParameterConfig[],
  parent_url: string,
}
*/

interface PerformanceVariable {
  name: string,
  reference: number,
  thres_lower: string,
  thres_upper: string,
  unit: string,
  value: any,
}

interface TestParameter {
  name: string,
  value: any,
}

interface Record {
  id: number,
  software_stack: string,
  is_production_software_stack: boolean,
  system: string,
  environment: string,
  //variable: string,
  timestamp: string,
  result: string,
  fail_phase: string,
  fail_reason: string,
  performance_variables: PerformanceVariable[],
  test_parameters: TestParameter[],
  nodes: string[],
  // Test metadata
  description: string,
  maintainers: string[],
  git_link: string,
  test_suite_version: string,
  test_suite_branch: string,
  tags: string[],
  // Not set here, but in the view
  pv_unit: string,
  pv_value: string,
  // For rendering
  x: number,
  y: number,
}

interface ReframeState {
  groups: ReframeItem[],
  tests: ReframeItem[],
  systems: string[],
  environments: string[],
  software_stacks: string[],
  studies: string[],
  variables: string[],
  parameters: ParameterConfig[],
  fetchingData: boolean,
  currentQuery: string,
  currentRecords: Record[],
  retrievalTime: number
}

const REFRAME_API_ENDPOINT = `${import.meta.env.VITE_REFRAME_API_ENDPOINT}`;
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
      fetchingData: false,
      currentQuery: '',
      currentRecords: [],
      retrievalTime: 0.0,
    }),
    mutations: {
      SET_GROUPS(state: ReframeState, payload: ReframeItem[]): void {
        state.groups = [...payload].sort((a,b) => a.toString().toLowerCase().localeCompare(b.toString().toLowerCase()));
      },
      SET_TESTS(state: ReframeState, payload: ReframeItem[]): void {
        state.tests = [...payload].sort((a,b) => a.toString().toLowerCase().localeCompare(b.toString().toLowerCase()));
      },
      SET_SYSTEMS(state: ReframeState, payload: string[]): void {
        state.systems = [...payload].sort((a,b) => a.toString().toLowerCase().localeCompare(b.toString().toLowerCase()));
      },
      SET_ENVIRONMENTS(state: ReframeState, payload: string[]): void {
        state.environments = [...payload].sort((a,b) => a.toString().toLowerCase().localeCompare(b.toString().toLowerCase()));
      },
      SET_SOFTWARE_STACKS(state: ReframeState, payload: string[]): void  {
        state.software_stacks = [...payload].sort((a,b) => a.toString().toLowerCase().localeCompare(b.toString().toLowerCase()));
      },
      SET_STUDIES(state: ReframeState, payload: string[]): void  {
        state.studies = [...payload].sort((a,b) => a.toString().toLowerCase().localeCompare(b.toString().toLowerCase()));
      },
      SET_VARIABLES(state: ReframeState, payload: string[]): void {
        state.variables = [...payload].sort((a,b) => a.toString().toLowerCase().localeCompare(b.toString().toLowerCase()));
      },
      SET_PARAMETERS(state: ReframeState, payload: ParameterConfig[]): void {
        state.parameters = [...payload].sort((a,b) => a.toString().toLowerCase().localeCompare(b.toString().toLowerCase()));
      },
      SET_FETCHING_DATA(state: ReframeState, payload: boolean): void {
        state.fetchingData = payload;
      },
      SET_CURRENT_QUERY(state: ReframeState, payload: string): void {
        state.currentQuery = payload;
      },
      SET_CURRENT_RECORDS(state: ReframeState, payload: Record[]): void {
        state.currentRecords = payload;
      },
      SET_RETRIEVAL_TIME(state: ReframeState, retrievalTime: number) : void {
        state.retrievalTime = retrievalTime;
      },
    },
    actions: {
      apiGetQuery({commit}, {url}): Promise<any> {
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
      get_groups({commit, dispatch},{study}): void {
        commit('SET_FETCHING_DATA', true)
        let url = `${REFRAME_API_ENDPOINT}/tests`
        if (study != '') {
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
      get_tests({commit, dispatch},{study, group}): void {
        commit('SET_FETCHING_DATA', true)
        let url = `${REFRAME_API_ENDPOINT}/tests/${group}`
        if (study != '') {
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
      get_systems({commit, dispatch},{group,test}): void {
        commit('SET_FETCHING_DATA', true)
        return dispatch('apiGetQuery', {'url':`${REFRAME_API_ENDPOINT}/tests/${group}/${test}`})
          .then((responseData: any)=>{
              commit('SET_SYSTEMS', responseData.tests.tests)
          })
          .finally(()=>{
            commit('SET_FETCHING_DATA', false)
          })
      },
      */
      /*
      get_environments({commit, dispatch},{group,test,system}): void {
        commit('SET_FETCHING_DATA', true)
        return dispatch('apiGetQuery', {'url':`${REFRAME_API_ENDPOINT}/tests/${group}/${test}/${system}`})
          .then((responseData: any)=>{
              commit('SET_ENVIRONMENTS', responseData.tests.tests)
          })
          .finally(()=>{
            commit('SET_FETCHING_DATA', false)
          })
      },
      */
      /*
      get_variables({commit, dispatch},{group,test,system,environment}): void {
        commit('SET_FETCHING_DATA', true)
        return dispatch('apiGetQuery', {'url':`${REFRAME_API_ENDPOINT}/tests/${group}/${test}/${system}/${environment}`})
          .then((responseData: any)=>{
              commit('SET_VARIABLES', responseData.tests.tests)
          })
          .finally(()=>{
            commit('SET_FETCHING_DATA', false)
          })
      },
      */
      get_software_stacks({commit, dispatch},{group,test,study,min_timestamp,max_timestamp}): void {
        commit('SET_FETCHING_DATA', true)
        let url = `${REFRAME_API_ENDPOINT}/tests/${group}/${test}/_software_stacks`;

        const urlparams = {};
        if (study != '')
            urlparams['study'] = study;
        if (min_timestamp)
            urlparams['min_timestamp'] = min_timestamp;
        if (max_timestamp)
            urlparams['max_timestamp'] = max_timestamp;
        if (Object.keys(urlparams).length > 0)
            url += '?' + new URLSearchParams(urlparams).toString();

        return dispatch('apiGetQuery', {'url':url})
          .then((responseData: any)=>{
              commit('SET_SOFTWARE_STACKS', responseData.software_stacks)
          })
          .finally(()=>{
              commit('SET_FETCHING_DATA', false)
            })
      },
      get_studies({commit, dispatch}): void {
        commit('SET_FETCHING_DATA', true)
          return dispatch('apiGetQuery', {'url':`${REFRAME_API_ENDPOINT}/_studies`})
        .then((responseData: any)=>{
          commit('SET_STUDIES', responseData.studies)
        })
        .finally(()=>{
          commit('SET_FETCHING_DATA', false)
        })
      },
      get_parameters({commit, dispatch},{group,test,study,min_timestamp,max_timestamp}): void {
        commit('SET_FETCHING_DATA', true)
        let url = `${REFRAME_API_ENDPOINT}/tests/${group}/${test}/_params`;

        const urlparams = {};
        if (study != '')
            urlparams['study'] = study;
        if (min_timestamp)
            urlparams['min_timestamp'] = min_timestamp;
        if (max_timestamp)
            urlparams['max_timestamp'] = max_timestamp;
        if (Object.keys(urlparams).length > 0)
            url += '?' + new URLSearchParams(urlparams).toString();

        return dispatch('apiGetQuery', {'url':url})
          .then((responseData: any)=>{
              const params = []
              responseData.parameters.forEach((paramSpecification) => {
                const paramName = paramSpecification.name;
                let values = paramSpecification.values;
                if (paramSpecification.type == "int")
                {
                    values = values.map(v => parseInt(v as string));
                    values.sort((a,b) => (a as number) - (b as number));
                }
                params.push({
                    'key': paramName,
                    'type': paramSpecification.type,
                    'has_missing': paramSpecification.has_missing,
                    'has_null': values.includes(null),
                    'values': values
                });
              });
              params.sort((a, b) => a.key.localeCompare(b.key));
              commit('SET_PARAMETERS', params)
          })
          .finally(()=>{
            commit('SET_FETCHING_DATA', false)
          })
      },
      get_record_aggregation({commit, dispatch},{group, test, study, min_timestamp, max_timestamp}): void {
        commit('SET_FETCHING_DATA', true)
        let url = `${REFRAME_API_ENDPOINT}/tests/${group}/${test}/_timeseries`;

        const urlparams = {};
        if (study != '')
            urlparams['study'] = study;
        if (min_timestamp)
            urlparams['min_timestamp'] = min_timestamp;
        if (max_timestamp)
            urlparams['max_timestamp'] = max_timestamp;
        if (Object.keys(urlparams).length > 0)
            url += '?' + new URLSearchParams(urlparams).toString();

        const t0 = new Date().getTime()

        return dispatch('apiGetQuery', {'url':url})
          .then((recordResponseData: any)=>{
            const records = []
            const occuringSystems = new Set()
            const occuringEnvironments = new Set()
            const occuringPerformanceVariables = new Set()
            const occuringTestParameters = new Set()

            commit('SET_RETRIEVAL_TIME', new Date().getTime() - t0)

            recordResponseData.timeseries.forEach((record) => {                
                const r = record;

                // Convert string (assumed to be in UTC) to Date
                r.timestamp = parse_timestamp(r.timestamp)

                occuringSystems.add(r.system)
                occuringEnvironments.add(r.environment)

                r.performance_variables.forEach((pv) => {
                    occuringPerformanceVariables.add(pv.name)
                })
                r.test_parameters.forEach((tp) => {
                    occuringTestParameters.add(tp.name)
                })

                records.push(r)
            })

            const systems = Array.from(occuringSystems.values())
            const environments = Array.from(occuringEnvironments.values())
            const perfvars = Array.from(occuringPerformanceVariables.values())

            systems.sort()
            environments.sort()
            perfvars.sort()

            commit('SET_SYSTEMS', systems)
            commit('SET_ENVIRONMENTS', environments)
            commit('SET_VARIABLES', perfvars)
            commit('SET_CURRENT_RECORDS', records)
          })
          .finally(()=>{
            commit('SET_FETCHING_DATA', false)
          })
      },
      clear_records({commit,dispatch}){
        commit('SET_CURRENT_RECORDS', [])
        commit('SET_RETRIEVAL_TIME', 0.0)
        commit('SET_SYSTEMS', [])
        commit('SET_ENVIRONMENTS', [])
        commit('SET_VARIABLES', [])
      }
    },
}

export {type ReframeState, type ReframeItem, type ReframeStudy, type Record, type ParameterConfig}
