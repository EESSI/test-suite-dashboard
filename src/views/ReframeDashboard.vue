<template>

  <div class="d-flex w-100 h-100 flex-column flex-grow-1 justify-content-between">
  
    <div class="d-flex flex-row flex-grow-1 h-100">

      <div class="d-flex flex-column justify-content-start flex-grow-1 w-100 col-3 m-0 p-0">

          <div class="d-flex card shadow flex-grow-0 m-1 p-1">
            <div class="mr-1">
              <button class="btn w-100 h-75 m-1" style="width:170px;" :class="[fetchingData ? 'btn-danger' : 'btn-success']" @click="plot" :disabled="fetchingData">{{ fetchingData ? "Fetching data..." : "Re-plot" }}</button>
            </div>
          </div>      

          <div class="d-flex card shadow flex-grow-0 m-1 p-1">
            <label class="mr-1"><b>Test selection</b></label>
            <table>
              <tr>
                <td><label class="mr-1">Group</label></td>
                <td>
                  <select class="custom-select custom-select-sm mr-2 mr-2" v-model="group" @change="groupChanged">
                    <option :value="null" disabled>Select a group...</option>
                    <option v-for="item in groups" :key="item.key" v-bind:value="item.key">{{item.key}} ({{item.doc_count}})</option>
                  </select>
                </td>
              </tr>
              <tr>
                <td><label class="mr-1">Test</label></td>
                <td>
                  <select class="custom-select custom-select-sm mr-2" v-model="test" @change="testChanged">
                    <option :value="null" disabled>Select a test...</option>
                    <option v-for="item in tests" :key="item.key" v-bind:value="item.key">{{item.key}} ({{item.doc_count}})</option>
                  </select>
                </td>
              </tr>
            </table>            
            <label class="mr-1 p-2">{{store.state.reframe.currentRecords.length}} records (XXX incorrect?)</label>
          </div>

          <div class="d-flex card shadow flex-grow-0 m-1 p-1">
            <label class="mr-1"><b>Filtering</b></label>
            <table>
              <tr>
                <td><label class="mr-1">System</label></td>
                <td>
                  <select class="custom-select custom-select-sm mr-2" v-model="system" @change="plot">
                    <option :value="null" v-if="systems.length > 1">*</option>
                    <option v-for="item in systems" :key="item.key">{{item.key}}</option>
                  </select>
                </td>
                <td><label class="mr-1">({{systems.length}})</label></td>
              </tr>
              <tr>
                <td><label class="mr-1">Toolchain</label></td>
                <td>
                  <select class="custom-select custom-select-sm mr-2" v-model="toolchain" @change="plot">
                    <option :value="null" v-if="toolchains.length > 1">*</option>
                    <option v-for="item in toolchains" :key="item">{{item}}</option>
                  </select>
                </td>
                <td><label class="mr-1">({{toolchains.length}})</label></td>
              </tr>
              <!-- available parameters are dynamic per test -->
              <tr v-for="parameter in parameters" :key=parameter.key>
                <td><label class="mr-1">{{parameter.key}}</label></td>
                <!-- xxx set v-model -->
                <select class="custom-select custom-select-sm mr-2" v-model="parameterValues[parameter.key]" @change="plot">
                    <option :value="null" v-if="parameter.values.length > 1">*</option>
                    <option v-for="paramvalue in parameter.values" :key="paramvalue">{{paramvalue}}</option>
                </select>
                <td><label class="mr-1">({{parameter.values.length}})</label></td>
              </tr>
            </table>
          </div>

          <div class="d-flex card shadow flex-grow-0 m-1 p-1">
            <label class="mr-1"><b>Plotting</b></label>
            <table>
              <tr>
                <td><label class="mr-1">X</label></td>
                <td>
                  <select class="custom-select custom-select-sm mr-2" v-model="x" @change="plot">
                    <option value="time">Time</option>
                    <option value="__system">System ({{systems.length}})</option>
                    <option value="__toolchain">Toolchain ({{toolchains.length}})</option>
                    <option v-for="item in parameters" :key="item.key" v-bind:value="item.key">{{item.key}} ({{item.values.length}})</option>
                  </select>
                </td>
              </tr>                

              <tr>
                <td><label class="mr-1">Y</label></td>
                <td>
                  <select class="custom-select custom-select-sm mr-2" v-model="variable" @change="plot">
                    <option v-for="item in variables" :key="item">{{item}}</option>
                  </select>
                </td>
                <td><label class="mr-1">({{variables.length}})</label></td>
              </tr>

              <tr>
                <td>&nbsp;</td>
                <td>
                  <div class="form-checkbox form-check-inline mr-2">        
                    <input type="checkbox" class="form-check-input" v-model="y_logscale" @change="plot">
                    <label class="form-check-label">Log scale</label>
                  </div>
                  <div class=" form-checkbox form-check-inline mr-2">
                    <input type="checkbox" class="form-check-input" v-model="y_q1_median_q3" :disabled="x == 'time'" @change="plot">
                    <label class="form-check-label">Q1-Median-Q3</label>
                  </div>                   
                </td>
              </tr>

              <tr>
                <td><label class="mr-1">Color</label></td>
                <td>
                  <select class="custom-select custom-select-sm mr-2" v-model="color" @change="plot">
                    <option :value="null">(unspecified)</option>
                    <option value="__system">System ({{systems.length}})</option>
                    <option value="__toolchain">Toolchain ({{toolchains.length}})</option>
                    <option v-for="item in parameters" :key="item.key" v-bind:value="item.key">{{item.key}} ({{item.values.length}})</option>
                  </select>
                </td>
              </tr>

              <tr>
                <td><label class="mr-2">Shape</label></td>
                <td>
                  <select class="custom-select custom-select-sm mr-2" v-model="shape" @change="plot">
                    <option :value="null">(unspecified)</option>
                    <option value="__system">System ({{systems.length}})</option>
                    <option value="__toolchain">Toolchain ({{toolchains.length}})</option>
                    <option v-for="item in parameters" :key="item.key" v-bind:value="item.key">{{item.key}} ({{item.values.length}})</option>
                  </select>
                </td>
              </tr>
            </table>

          </div>

          <div id="clipboard" class="d-flex card shadow m-1 p-0">
            <a :href="$options.api_server + clipboard_path">{{clipboard_path}}</a>
          </div>

          <div class="d-flex card shadow flex-grow-0 m-1 p-1">
            <div class="mr-1">                
                <button class="btn w-100 h-75 m-1" style="width:170px;" @click="copy_vega_spec_to_clipboard">Copy Vega spec</button>
            </div>
          </div>      


      </div>

      <div class="d-flex card shadow col-9 m-1 p-1">
        <div id="viz"></div>
      </div>

    </div>

  </div>
</template>

<script lang="ts">
import { defineComponent, computed, ref, ComputedRef, watch, onMounted, isProxy, toRaw } from 'vue';
import { Spec, Axis, Scale, Signal, Transforms, ValuesData } from 'vega-typings';
import embed from 'vega-embed';
import { useStore } from 'vuex';
import { ReframeItem, Record, Parameter } from '../store/modules/ReframeModule'

export default defineComponent({
  name: 'ReframeDashboard',

  setup(){
    const store = useStore()
    const fetchingData = computed(()=>store.state.reframe.fetchingData)
    const groups : ComputedRef<Array<ReframeItem>> = computed(()=>store.state.reframe.groups)
    const tests : ComputedRef<Array<ReframeItem>> = computed(()=>store.state.reframe.tests)
    const systems : ComputedRef<Array<ReframeItem>> = computed(()=>store.state.reframe.systems)
    // XXX why are systems and toolchains of different type?
    const toolchains : ComputedRef<Array<string>> = computed(()=>store.state.reframe.toolchains)
    const variables : ComputedRef<Array<string>> = computed(()=>store.state.reframe.variables)
    const parameters : ComputedRef<Array<Parameter>> = computed(()=>store.state.reframe.parameters)
    const currentQuery = computed(()=>store.state.reframe.currentQuery)
    const currentRecords : ComputedRef<Array<Record>> = computed(()=>store.state.reframe.currentRecords)
    const group = ref(null)
    const test = ref(null)
    const system = ref(null)
    const toolchain = ref(null)
    const variable = ref(null)
    const value_name = ref('')          // XXX get rid of value_name and use variable instead?
    const value_unit = ref('');
    const x = ref('time')
    const y_logscale = ref(false)
    const y_q1_median_q3 = ref(false)
    const color = ref('__system')
    const shape = ref('__toolchain')
    const visible_def = ref(null);
    const clipboard_path = ref('(clipboard)')
    let currentPlotSpec = null;
    const parameterValues = ref(new Map<string,string[]>());

    const PLOT_WIDTH = 1000;
    const PLOT_HEIGHT = 620;

    function groupChanged() {
      store.dispatch(`reframe/get_tests`,{'group':group.value})
    }

    function testChanged() {      
      // get updated records data
      store.dispatch(`reframe/get_parameters`,{'group':group.value, 'test': test.value})
      .then(()=>{
        store.dispatch(`reframe/get_record_aggregation`,{'group':group.value, 'test': test.value}) 
          .then(()=>{
            
            system.value = null;
            if (systems.value.length == 1)
              system.value = systems.value[0].key;

            toolchain.value = null;
            if (toolchains.value.length == 1)
              toolchain.value = toolchains.value[0];

            variable.value = variables.value[0];
            if (variables.value.find((e) => e == "time_run"))
              variable.value = "time_run";

            let params = new Map<string,string[]>();
            parameters.value.forEach(item => {
              params.set(item.key, toRaw(item.values));
            });
            parameterValues.value = params;

            value_name.value = variable.value;            

            plot();
          })
      });
    }
    
    function plot() {

      // Need to find first record that matches current system, toolchain, variable setting,
      // to determine value unit
      // XXX the unit for each variable should really be provided by the API

      const unit_element = currentRecords.value.find(e => {        
        if ((system.value === null || e.__system == system.value)
            && (toolchain.value === null || e.__toolchain == toolchain.value)
            && e.pv_name == variable.value)
        {
            // XXX For some reason, even when returning a string we still get
            // a proxy back from find()
            return e.pv_unit;
        }
      })
      const current_unit = toRaw(unit_element).pv_unit;
      
      // Build up plot spec

      let padding = {"left": 20, "right": 20, "top": 20, "bottom": 20};

      let signals_spec : Array<Signal> = [
        // Used in beeswarm plot
        { name: 'plotHeight', value: 60 },
        // https://github.com/vega/react-vega/issues/85#issuecomment-1246000772
        /*
        {
            name: "width",
            init: "containerSize()[0] - padding['left'] - padding['right']",
            on: [{ events: "window:resize", update: "containerSize()[0] - padding['left'] - padding['right']" }]
        },        
        {
            name: "height",
            init: "containerSize()[1] - padding['top'] - padding['bottom']",
            on: [{ events: "window:resize", update: "containerSize()[1] - padding['top'] - padding['bottom']" }]
        },
        */
      ]

      let transforms : Array<Transforms> = [        
        {type: 'collect', sort: {field: 'timestamp'}},
        {type: 'filter', expr: "datum.pv_value != null"},
        {type: 'filter', expr: `datum.pv_name == "${variable.value}"`},
        {type: 'formula', expr: 'timeFormat(datum["timestamp"], "%d-%m-%Y %H:%M:%S")', 'as': 'date_as_string'}
      ]

      // Filter the test records based on system, toolchain and parameter values chosen by the user (if any)
        
      if (system.value)
        transforms.push({type: 'filter', expr: `datum.__system == "${system.value}"`})

      if (toolchain.value)
        transforms.push({type: 'filter', expr: `datum.__toolchain == "${toolchain.value}"`})

      if (parameterValues.value)
      {
        Object.keys(parameterValues.value).forEach(param_name => {
          const param_value = parameterValues.value[param_name];          
          if (param_value) {
            transforms.push({type: 'filter', expr: `datum["${toRaw(param_name)}"] == "${toRaw(param_value)}"`});
          }
        });
      }

      // Set up rest of the plot

      if (x.value != 'time')
      {
        // For fixing in-place datapoints in Y with beeswarm plot
        transforms.push({type:'formula', as:'fy', expr:'datum.pv_value'})
      }

      let data_spec : Array<ValuesData> = [
        {
          name: 'records',
          format: {
            type: 'json',
            // "timestamp": "2021-09-20T16:14:09+02:00" 
            parse: {
                'timestamp': 'date',
                // Special-case parsing of a number of parameters to enforce correct numerical sorting. 
                // This is a workaround until we get information from the API about the type of data
                // stored for a parameter, or the API returns numerical values no longer as strings.
                'tp_array_size': 'number',
                'tp_messagesize': 'number',
                'tp_N': 'number',
                'tp_nnnodes': 'number',
                'tp_num_subdomains': 'number',
                'tp_omp_threads': 'number',
            }
            // XXX this doesn't work although the docs say so. it turns the date into
            // a string field instead of a Date value
            //'parse': {'timestamp': "date:'%Y-%m-%dT%H:%M:%S%Z'"}
          },
          transform : transforms,
          values: null,
        }
      ]      

      let xscale : Scale = null;
      let yscale : Scale = null;

      if (y_logscale.value)
      {
        yscale = {
          name: 'yscale',
          type: 'log', 
          zero: false,
          range: 'height',
          nice: true,
          domain: {data: 'records', field: 'pv_value'},
          domainRaw: {signal: 'v_zoom_domain'}
        }
      }
      else      
      {
        yscale = {
          name: 'yscale',
          type: 'linear', 
          zero: true,
          range: 'height',
          nice: true,                  
          domain: {data: 'records', field: 'pv_value'},
          domainRaw: {signal: 'v_zoom_domain'}
        }
      }

      let scales_spec : Array<Scale> = [
        yscale
      ]

      let axes_spec : Array<Axis> = [
        {
          orient: 'left', 
          scale: 'yscale',
          labelFontSize: 16,
          grid: true,
        }
      ]  
    
      // Marks and legends depend on the values plotted  
        
      let marks_spec = []
      let legends_spec = []        
      let color_spec = {}        
      let shape_spec = {}
      
      if (color.value)
      {        
        color_spec = {scale: 'color', field: color.value};
        
        let title = color.value;
        if (color.value == '__system')
          title = 'System';
        else if (color.value == '__toolchain')
          title = 'Toolchain';
        
        legends_spec.push({     
            // stroke (line) color
            stroke: 'color',  
            symbolType: 'stroke',
            symbolStrokeWidth: 5,
            title: title,
            titleFontSize: 14,
            labelFontSize: 14,
            labelLimit: 180       // Width in pixels, to make sure label names don't get cut off
        })
        
        if (color.value == '__system')
        {
          // Use a consistent color scheme for systems, so selecting a subset
          // (e.g. fat nodes) does not suddenly show the same data plot in a different color 
          const system_domain = [ 'snellius:thin', 'snellius:fat', 'snellius:gpu', 'snellius:himem_4tb', 'snellius:himem_8tb'];
          const system_range = ['#377eb8', '#984ea3', '#4daf4a', '#ff7f00', '#e41a1c'];

          // If the user filters on a specific system then only use that value in
          // the color scale, as otherwise you still get all legend entries, which is confusing
          // XXX argh, this still shows all the labels in case the selected system filter is '*',
          // even if the data only contains has a subset of the system types  
          // https://github.com/vega/vega/issues/2535 gives some hints, but it introduces more complexity

          let concrete_domain = system_domain;
          let concrete_range = system_range;

          if (system.value) {
              concrete_domain = [system.value];
              let idx = system_domain.findIndex(e => e == system.value);
              concrete_range = [ system_range[idx] ];
          }

          scales_spec.push({
              name: 'color',
              type: 'ordinal',          
              // Map first 5 colors of the set1 color scheme (red, blue, green, purple, orange)
              // to something meaningful for the type of node, e.g. gpu is green
              domain: concrete_domain,
              range: concrete_range
          });
        }
        else
        {
          scales_spec.push({
              name: 'color',
              type: 'ordinal',  
              domain: {data: 'records', field: color.value},
              range: {scheme: 'set1'},
          });
        }                 
      }
        
      if (shape.value)
      {
        shape_spec = {scale: 'shape', field: shape.value};
        
        let title = shape.value;
        if (shape.value == '__system')
          title = 'System';
        else if (shape.value == '__toolchain')
          title = 'Toolchain';        
        
        legends_spec.push({
            shape: 'shape',
            symbolType: 'circle',
            title: title,
            titleFontSize: 13,
            labelFontSize: 13,
            labelLimit: 180       // Width in pixels, to make sure label names don't get cut off   
        })
        
        scales_spec.push({
            name: 'shape',
            type: 'ordinal',
            domain: {'data': 'records', 'field': shape.value},
            // Use custom range, as otherwise we always get circles and squares,
            // which look too much alike
            range: ['circle', 'triangle', 'cross', 'diamond', 'square']
        })                   
      }        
      
      // Marks
        
      if (x.value == 'time')
      {
        // Lines over time, with points to mark data points

        xscale = {
          name: 'xscale',
          type: 'time',
          range: 'width',
          domain: {'data': 'records', 'field': 'timestamp'},
          domainRaw: {signal: 'h_zoom_domain'}
        };
        
        scales_spec.push(xscale);
        
        axes_spec.push({
          orient: 'bottom',
          scale: 'xscale',
          format: '%d/%m/%y',
          titleFontSize: 13,
          labelFontSize: 13,
        });
        
        let groupby = Array.from(parameters.value.map(e => e.key));
        groupby.push('__system');
        groupby.push('__toolchain');                
        
        let line_enter_update_spec = {          
          x: {scale: 'xscale', field: 'timestamp'},
          y: {scale: 'yscale', field: 'pv_value'},
          strokeWidth: {value: 2},
          // XXX is this used at all?
          tooltip: {signal: '{pv_value: datum.pv_value, timestamp: datum.date_as_string, url: datum.url}'},
          // XXX clipping does not seem to work
          //clip: true,
        };

        // The evaluated object is passed to the custom tooltip function, see embed() call below
        // XXX this is a really unfortunate way of having to pass the data to the tooltip() function. this
        // will get fixed with the D3-based plot replacing the Vega one.
        let tooltip_data = `{
            pv_value: datum.pv_value,
            pv_unit: datum.pv_unit,
            timestamp: datum.date_as_string, 
            System: datum.__system, 
            Toolchain: datum.__toolchain, 
            tp_array_size: datum.tp_array_size,
            tp_constraint: datum.tp_constraint, 
            tp_launcher: datum.tp_launcher, 
            tp_messagesize: datum.tp_messagesize,
            tp_N: datum.tp_N,
            tp_nnodes: datum.tp_nnodes,
            tp_num_subdomains: datum.tp_num_subdomains,
            tp_omp_threads: datum.tp_omp_threads,
            url: datum.url
        }`;

        let shape_enter_update_spec = {
          x: {scale: 'xscale', field: 'timestamp'},
          y: {scale: 'yscale', field: 'pv_value'},
          strokeWidth: {value: 3},
          size: {value: 30},
          tooltip: {signal: tooltip_data}
        };
        
        if (color.value)
        {
          line_enter_update_spec['stroke'] = color_spec;
          shape_enter_update_spec['stroke'] = color_spec;
          shape_enter_update_spec['fill'] = color_spec;          
        }

        if (shape.value)
          shape_enter_update_spec['shape'] = shape_spec;
        
        marks_spec = [        
          {
            type: 'group',
            from: {
              facet: {
                name: 'grouped_series',
                data: 'records',
                groupby: groupby
              }
            },
            marks: [
              // Line
              {
                type: 'line',
                from: {data: 'grouped_series'},
                encode: {                            
                  enter: line_enter_update_spec,
                  update: line_enter_update_spec
                }
              },
              // Point makers
              {
                type: 'symbol',  
                from: {'data': 'grouped_series'},
                encode: {
                  enter: shape_enter_update_spec,
                  update: shape_enter_update_spec,
                  hover: {
                    stroke: {value: 'rgb(0,0,0)'},
                    size: {value: 60}
                  }
                }
              }
            ]
          }
        ]
      }
      else
      {
        // Beeswarm plot

        // XXX no easy H axes zoom
        xscale = {
          name: 'xscale',
          type: 'band',
          domain: {
            data: 'records',
            field: x.value,
            sort: true
          },
          range: 'width'
        };

        scales_spec.push(xscale);
        
        let title = x.value;
        if (x.value == '__system')
          title = 'System';
        else if (x.value == '__toolchain')
          title = 'Toolchain';        
        
        axes_spec.push({ 
          orient: 'bottom', 
          scale: 'xscale', 
          title: title,
          titleFontSize: 13,
          labelFontSize: 13,
        })
        
        let enter_spec = {
          strokeWidth: {'value': 2},
          xfocus: {scale: 'xscale', field: x.value, band: 0.5},
          fy: {scale:'yscale', field:'fy'},
          tooltip: {signal: `{pv_value: datum.pv_value,
                              timestamp: datum.date_as_string, 
                              System: datum.__system, 
                              Toolchain: datum.__toolchain, 
                              tp_array_size: datum.tp_array_size,
                              tp_constraint: datum.tp_constraint, 
                              tp_launcher: datum.tp_launcher, 
                              tp_messagesize: datum.tp_messagesize,
                              tp_N: datum.tp_N,
                              tp_nnodes: datum.tp_nnodes,
                              tp_num_subdomains: datum.tp_num_subdomains,
                              tp_omp_threads: datum.tp_omp_threads,                              
                              url: datum.url}`},
          size: {value: 30}
        };

        let update_color;
        
        if (color.value)
        {
          enter_spec['fill'] = {scale: 'color', field: color.value};
          update_color = {scale: 'color', field: color.value};
        }
        else
        {
          enter_spec['fill'] = {value: 'black'}  // XXX
          update_color = { value: 'black'};
        }
          
        if (shape.value)
          enter_spec['shape'] = {scale: 'shape', field: shape.value};
          
        let node_marks = {
          name: 'nodes',
          type: 'symbol',
          from: {'data': 'records'},
          encode: {
            enter: enter_spec,
            hover: {
                stroke: {value: 'rgb(0,0,0)'},
                size: {value: 60}
            },
            update: {
              fy: {scale:'yscale', field:'fy'},
              stroke: update_color,
              size: {value: 30}
            }
          },            
          transform: [
            {
              type: 'force',
              iterations: 40,
              static: false,
              forces: [
                {force: 'collide', iterations: 20, radius: 5},
                {force: 'x', x: 'xfocus', strength: 0.7}
              ]
            }
          ]
        }        
        
        marks_spec = [node_marks];
          
        if (y_q1_median_q3.value)
        {            
          marks_spec = [

            // Original beeswarm points
            node_marks,
            
            // Quartile markers
            {
              type: 'group',

              from: {
                facet: {
                  name: 'grouped',
                  data: 'records',          
                  groupby: x
                }
              },
            
              data: {
                name: 'summary',
                source: 'grouped',
                transform: [
                  {
                    type: 'aggregate',
                    fields: ['pv_value', 'pv_value', 'pv_value', 'pv_value', 'pv_value'],
                    ops: ['min', 'q1', 'median', 'q3', 'max'],
                    as: ['min', 'q1', 'median', 'q3', 'max']
                  }
                ]
              },

              encode: {
                enter: {
                  xc: {scale: 'xscale', field: x.value, band: 0.5},
                  width: {signal: 'plotHeight'},
                  height: {signal: 'height'}
                }
              },
              
              marks: [              
                // Q1 - Q3 box
                {
                  type: 'rect',
                  from: {data: 'summary'},
                  encode: {
                    enter: {
                      stroke: {value: 'black'},
                      strokeWidth: {value: 1},
                      tooltip: {signal: '{median: datum.median, q3: datum.q3, q1: datum.q1}'}
                    },
                    update: {
                      xc: {signal: 'plotHeight / 2'},
                      width: {value: 100},
                      y: {scale: 'yscale', field: 'q3'},
                      y2: {scale: 'yscale', field: 'q1'}
                    }
                  }
                },
                
                // Median line (drawn as thin box)
                {
                  type: 'rect',
                  from: {data: 'summary'},
                  encode: {
                    enter: {
                      fill: {value: 'black'},
                      height: {value: 1}
                    },
                    update: {
                      xc: {signal: 'plotHeight / 2'},
                      width: {value: 100},
                      y: {scale: 'yscale', field: 'median'}
                    }
                  }
                }
              ]
            }
          ]
        } // if (y_q1_median_q3)

      }

      // Add interactive axis zoom

      signals_spec.push({"name": "h_zoom_domain"});
      signals_spec.push({"name": "v_zoom_domain"});

      let xscale_h_zoom = JSON.parse(JSON.stringify(xscale));
      xscale_h_zoom.name = 'xscale_h_zoom';
      delete xscale_h_zoom.domainRaw;
      let yscale_v_zoom = JSON.parse(JSON.stringify(yscale));
      yscale_v_zoom.name = 'yscale_v_zoom';
      delete yscale_v_zoom.domainRaw;

      const INTERACTIVE_AXES = [
        {
          "type": "group",
          "name": "h_zoom",
          "encode": {
            "enter": {
              "x": {"value": 0},
              "y": {"value": PLOT_HEIGHT+2},
              "height": {"value": 20},
              "width": {"value": PLOT_WIDTH},
              "fill": {"value": "transparent"}
            }
          },
          "signals": [
            {
              "name": "h_brush", "value": 0,
              "on": [
                {
                  "events": "@h_zoom:mousedown",
                  "update": "[x(), x()]"
                },
                {
                  "events": "[@h_zoom:mousedown, window:mouseup] > window:mousemove!",
                  "update": "[h_brush[0], clamp(x(), 0, width)]"
                },
                {
                  "events": {"signal": "delta"},
                  "update": "clampRange([anchor[0] + delta, anchor[1] + delta], 0, width)"
                }
              ]
            },
            {
              "name": "anchor", "value": null,
              "on": [{"events": "@h_brush:mousedown", "update": "slice(h_brush)"}]
            },
            {
              "name": "xdown", "value": 0,
              "on": [{"events": "@h_brush:mousedown", "update": "x()"}]
            },
            {
              "name": "delta", "value": 0,
              "on": [
                {
                  "events": "[@h_brush:mousedown, window:mouseup] > window:mousemove!",
                  "update": "x() - xdown"
                }
              ]
            },
            {
              "name": "h_zoom_domain",
              "push": "outer",
              "on": [
                {
                  "events": {"signal": "h_brush"},
                  "update": "span(h_brush) ? invert('xscale_h_zoom', h_brush) : null"
                }
              ]
            }
          ],
          "scales": [
            xscale_h_zoom
          ],
          "marks": [
            {
              "type": "rect",
              "name": "h_brush",
              "encode": {
                "enter": {
                  "y": {"value": 0},
                  "height": {"value": 20},
                  "fill": {"value": "#333"},
                  "fillOpacity": {"value": 0.3}
                },
                "update": {
                  "x": {"signal": "h_brush[0]"},
                  "x2": {"signal": "h_brush[1]"}
                }
              }
            }
          ]
        },

        {
          "type": "group",
          "name": "v_zoom",
          "encode": {
            "enter": {
              "x": {"value": -42},
              "y": {"value": 0},
              "height": {"value": PLOT_HEIGHT},
              "width": {"value": 40},
              "fill": {"value": "transparent"}
            }
          },
          "signals": [
            {
              "name": "v_brush", "value": 0,
              "on": [
                {
                  "events": "@v_zoom:mousedown",
                  "update": "[y(), y()]"
                },
                {
                  "events": "[@v_zoom:mousedown, window:mouseup] > window:mousemove!",
                  "update": "[v_brush[0], clamp(y(), 0, height)]"
                },
                {
                  "events": {"signal": "delta"},
                  "update": "clampRange([anchor[0] + delta, anchor[1] + delta], 0, height)"
                }
              ]
            },
            {
              "name": "anchor", "value": null,
              "on": [{"events": "@v_brush:mousedown", "update": "slice(v_brush)"}]
            },
            {
              "name": "ydown", "value": 0,
              "on": [{"events": "@v_brush:mousedown", "update": "y()"}]
            },
            {
              "name": "delta", "value": 0,
              "on": [
                {
                  "events": "[@v_brush:mousedown, window:mouseup] > window:mousemove!",
                  "update": "y() - ydown"
                }
              ]
            },
            {
              "name": "v_zoom_domain",
              "push": "outer",
              "on": [
                {
                  "events": {"signal": "v_brush"},
                  "update": "span(v_brush) ? reverse(invert('yscale_v_zoom', v_brush)) : null"
                }
              ]
            }
          ],
          "scales": [
            yscale_v_zoom
          ],
          "marks": [
            {
              "type": "rect",
              "name": "v_brush",
              "encode": {
                "enter": {
                  "x": {"value": 0},
                  "width": {"value": 40},
                  "fill": {"value": "#333"},
                  "fillOpacity": {"value": 0.3}
                },
                "update": {
                  "y": {"signal": "v_brush[0]"},
                  "y2": {"signal": "v_brush[1]"}
                }
              }
            }
          ]
        }
      ];

      marks_spec.push(INTERACTIVE_AXES[0]);
      marks_spec.push(INTERACTIVE_AXES[1]);

      // Put together plot specification 

      let title = [`${group.value} • ${test.value}`, `${variable.value} (${current_unit})`];
      if (system.value)
        title[0] += ` • ${system.value}`;
      if (toolchain.value)
        title[0] += ` • ${toolchain.value}`;

      if (parameterValues.value)
      {
        Object.keys(parameterValues.value).forEach(param_name => {
          const param_value = parameterValues.value[param_name];
          if (param_value) {
            title[0] += ` • ${toRaw(param_name)}=${toRaw(param_value)}`;
          }
        });
      }

      let plot_spec : Spec = {
        $schema: 'https://vega.github.io/schema/vega/v5.json',
        // Needed, as otherwise Save as PNG file becomes transparent
        background: 'white',
        padding: padding,
        title: {text: title},
        signals: signals_spec,
        data: data_spec,
        axes: axes_spec,
        scales: scales_spec,
        marks: marks_spec,
        legends: legends_spec  
      };
      
      // Actually use the (already loaded) data
      (plot_spec.data[0] as ValuesData).values = currentRecords.value;
      
      currentPlotSpec = plot_spec;
      draw();
    }

    function draw(){
      let spec = currentPlotSpec;

      //spec.width = 'container';
      //spec.height = 'container';
      //spec.autosize = {type: 'fit', resize: true};  

      spec.autosize = {type: 'pad', 'contains': 'padding'};
      spec.width = PLOT_WIDTH;
      spec.height = PLOT_HEIGHT;

      var options = {};

      function format_tooltip(value, sanitize) {        
        let s = `
            <table>
            <tr><td><b>Timestamp</b><td>${value.timestamp}</tr>
            <tr><td><b>Value</b><td>${value.pv_value} ${value.pv_unit}</tr>
            <tr><td><b>System</b><td>${value.System}</tr>
            <tr><td><b>Toolchain</b><td>${value.Toolchain}</tr>`;
            if (parameterValues.value)
            {                            
                for (let param_name of toRaw(parameterValues.value).keys()) {
                    console.log('2', param_name, value, value[param_name]);
                    if (value[param_name]) {
                        s += `<tr><td><b>${param_name}</b><td>${value[param_name]}</tr>`;
                    }
                }
            }

        s += '</table>';
        return s;
      } 

      options['tooltip'] = {formatTooltip: format_tooltip};

      embed('#viz', spec, options).then(result => {
        // XXX listens to way too many events :-/
        // disable until we fix axes interaction
        /*
        result.view.addEventListener('click', (event, item) => {
          console.log('CLICK', event, item);
          if (item && item.datum)
            clipboard_path.value = item.datum.url; 
        });
        */
      }).catch(console.warn);
    }

    function copy_vega_spec_to_clipboard() {
        navigator.clipboard.writeText(JSON.stringify(currentPlotSpec, null, 2));        
    }

    onMounted(() => {
      store.dispatch(`reframe/get_groups`)
    })  

    return {
      store,
      fetchingData,
      groups,
      tests,
      systems,
      toolchains,
      variables,
      parameters,
      group,
      test,
      system,
      toolchain,
      variable,
      value_name,
      value_unit,
      x,
      y_logscale,
      y_q1_median_q3,
      color,
      shape,
      visible_def,
      clipboard_path,
      groupChanged,
      testChanged,
      plot,
      copy_vega_spec_to_clipboard,
      parameterValues
    }
  },
})
</script>


<style>
*{
  box-sizing: border-box;
}
html, body{
  width: 100%;
  height: 100%;
  overflow: hidden;
  padding: 0;
  margin: 0;
}
</style>


<style scoped>
header{
  display: flex;
  justify-content: left; 
  padding: .5rem;
  gap: 1rem;
  background-color: #eee;
}
.hor{
  display: flex;
  width: 100%;
  height: 100%;
}

#app{
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
}
input{
  width: 100%;
}
#viz{
  overflow: hidden;
  //background-color: red;  /* For debugging */
  padding: 0;
  height: 800px;
}

input[type="checkbox"]
{
  display: inline-block;
  width: auto;
}

</style>

