import * as d3 from "d3";
import { markRaw } from "vue";

const MISSING = "<missing>";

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
  values: Array<string|number>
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

// Note: state for the currently shown performance value only!
enum DisplayStyle {
    Success,            // Successful test, including available performance value
    Failed,             // Failed test
    Aborted,            // Aborted test
    Skipped,            // Skipped test
    Missing,            // Successful test, but missing currently selected performance value
    Null,               // Successful test, but performance value is null
    Unknown,            // Successful test, but performance value is "<unknown>"
}

interface Record {
  id: string,
  hash: string,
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
  // Not set here, but in the view based on interaction. This is used for easier access to the current
  // value being plotted (which will always be only a single one) instead of having to
  // access the current value through performance_variables[] on each draw call.
  current_unit: string,
  current_value: string,
  // For rendering
  x: number,
  y: number,
  display: DisplayStyle,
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
  currentRecordDateRange: Date[],
  retrievalTime: number
}

const parse_timestamp = d3.utcParse("%Y-%m-%dT%H:%M:%S")

function sort_eessi_scale_values(values)
{
    // Improve EESSI "scale" parameter value order
    const CORE_PAT = new RegExp("^([0-9]+)_core(s?)$");
    const NODE_PAT = new RegExp("^([0-9]+)_node(s?)$");
    const FRACT_NODE_PAT = new RegExp("^1_([0-9]+)_node(s?)$");
    const CPN_NODES_PAT = new RegExp("^([0-9]+)_?cpn_([0-9]+)_?node(s?)$");

    let cores = [];
    let nodes = [];
    let fractional_nodes = [];
    let cpn_nodes = [];
    let others = []

    values.forEach(function (v) {

        let m = v.match(CORE_PAT);
        if (!m)
        {
            let m = v.match(NODE_PAT);
            if (!m)
            {
                let m = v.match(FRACT_NODE_PAT);
                if (!m)
                {
                    let m = v.match(CPN_NODES_PAT);
                    if (!m)
                    {
                        console.warn(`Could not determine pattern for "scale" value "${v}"`);
                        others.push(v);
                    }
                    else
                        cpn_nodes.push([ parseInt(m[2]), parseInt(m[1]), v ]);
                }
                else
                    fractional_nodes.push([ parseInt(m[1]), v ]);
            }
            else
                nodes.push([ parseInt(m[1]), v ]);
        }
        else
            cores.push([ parseInt(m[1]), v ]);
    });

    cores.sort((a,b) => a[0] - b[0]);
    nodes.sort((a,b) => a[0] - b[0]);
    fractional_nodes.sort((a,b) => b[0] - a[0]);
    cpn_nodes.sort(function (a,b) {
        // Nodes
        if (a[0] < b[0])
            return -1;
        else if (a[0] > b[0])
            return 1;
        else
        {
            // Cores per node
            if (a[1] < b[1])
                return -1;
            else if (a[1] > b[1])
                return 1;
            else
                return 0;
        }
    });

    console.log(`cores ${cores}`);
    console.log(`nodes ${nodes}`);
    console.log(`fractional_nodes ${fractional_nodes}`);
    console.log(`cpn_nodes ${cpn_nodes}`);
    console.log(`others ${others}`);

    let new_order = [];
    cores.forEach(function (t) { new_order.push(t[1]); });
    fractional_nodes.forEach(function (t) { new_order.push(t[1]); });
    nodes.forEach(function (t) { new_order.push(t[1]); });
    cpn_nodes.forEach(function (t) { new_order.push(t[2]); });
    others.forEach(function (t) { new_order.push(t); });

    return new_order;
}

// Authentication interface for potential authentication schemes, currently geared towards JWT's
interface AuthContext {
  getToken: () => string | null
  isAuthenticated: () => boolean
  getTenantId: () => string | null
}

const noAuth: AuthContext = {
  getToken: () => null,
  isAuthenticated: () => false,
  getTenantId: () => null,
}

interface Options {
  apiBase: string
}

export default function createStoreModule(options: Options = { apiBase: ''}, auth: AuthContext = noAuth) {
  const apiBase = options.apiBase;
  return {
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
      currentRecordDateRange: [null, null],
      retrievalTime: 0.0,
    }),
    mutations: {
      SET_GROUPS(state: ReframeState, payload: ReframeItem[]): void {
        // XXX shouldn't this sort on a/b.name?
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
        state.currentRecords = markRaw(payload);
      },
      SET_CURRENT_RECORDS_DATE_RANGE(state: ReframeState, date_range: Date[]): void {
        state.currentRecordDateRange = date_range;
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
                      "Content-type": "application/json; charset=UTF-8",
                      "Authorization": auth.isAuthenticated() ? `Bearer ${auth.getToken()}` : ''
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
        let url = `${apiBase}/tests`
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
        let url = `${apiBase}/tests/${group}`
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
        return dispatch('apiGetQuery', {'url':`${apiBase}/tests/${group}/${test}`})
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
        return dispatch('apiGetQuery', {'url':`${apiBase}/tests/${group}/${test}/${system}`})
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
        return dispatch('apiGetQuery', {'url':`${apiBase}/tests/${group}/${test}/${system}/${environment}`})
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
        let url = `${apiBase}/tests/${group}/${test}/_software_stacks`;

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
          return dispatch('apiGetQuery', {'url':`${apiBase}/_studies`})
        .then((responseData: any)=>{
          commit('SET_STUDIES', responseData.studies)
        })
        .finally(()=>{
          commit('SET_FETCHING_DATA', false)
        })
      },
      get_parameters({commit, dispatch},{group,test,study,min_timestamp,max_timestamp}): void {
        commit('SET_FETCHING_DATA', true)
        let url = `${apiBase}/tests/${group}/${test}/_params`;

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
                else if (paramName == "scale")
                    values = sort_eessi_scale_values(values);

                if (paramSpecification.has_missing)
                  values.push(MISSING);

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
        let url = `${apiBase}/tests/${group}/${test}/_timeseries`;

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

            let min_date : Date = null, max_date : Date = null;

            recordResponseData.timeseries.forEach((record) => {                
                const r = record;

                // Convert string (assumed to be in UTC) to Date
                const ts = parse_timestamp(r.timestamp)
                if (min_date == null || (min_date !== undefined && ts < min_date))
                    min_date = ts;
                if (max_date == null || (min_date !== undefined && ts > max_date))
                    max_date = ts;
                r.timestamp = ts;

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


            let date_range = new Array<Date>();
            date_range.push(min_date);
            date_range.push(max_date);

            commit('SET_SYSTEMS', systems)
            commit('SET_ENVIRONMENTS', environments)
            commit('SET_VARIABLES', perfvars)
            commit('SET_CURRENT_RECORDS', records)
            commit('SET_CURRENT_RECORDS_DATE_RANGE', date_range)
          })
          .finally(()=>{
            commit('SET_FETCHING_DATA', false)
          })
      },
      clear_records({commit,dispatch}){
        commit('SET_CURRENT_RECORDS', [])
        commit('SET_CURRENT_RECORDS_DATE_RANGE', [null, null])
        commit('SET_RETRIEVAL_TIME', 0.0)
        commit('SET_SYSTEMS', [])
        commit('SET_ENVIRONMENTS', [])
        commit('SET_VARIABLES', [])
      }
    },
  }
}

export {
    type ReframeState, type ReframeItem, type ReframeStudy,
    type Record,
    type ParameterConfig,
    DisplayStyle,
    sort_eessi_scale_values
}
