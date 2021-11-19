<template>

  <div class="d-flex w-100 h-100 flex-column flex-grow-1 justify-content-between">
  
    <div class="d-flex card shadow m-1 p-2 flex-row">
      <div class="mr-2">
        <button class="btn h-100" style="width:120px;" :class="[fetching_data ? 'btn-danger' : 'btn-success']" @click="plot" :disabled="fetching_data">{{ fetching_data ? "Fetching data..." : "Re-plot" }}</button>
      </div>
      <div class="d-flex flex-column">
        <form class="form-inline mb-2">
          <label class="mr-2">Group</label>
          <select class="custom-select custom-select-sm mr-2 mr-2" v-model="group" @change="groupChanged">
            <option v-for="item in groups" :key="item.key" v-bind:value="item.key">{{item.key}} ({{item.count}})</option>
          </select>
        
          <label class="mr-2">Test</label>
          <select class="custom-select custom-select-sm mr-2" v-model="test" @change="testChanged">
            <option v-for="item in tests" :key="item.key" v-bind:value="item.key">{{item.key}} ({{item.count}})</option>
          </select>
        
          <label class="mr-2">System ({{systems.length > 0 ? systems.length-1 : 0}})</label>
          <select class="custom-select custom-select-sm mr-2" v-model="system" @change="plot">
            <option v-for="item in systems" :key="item">{{item}}</option>
          </select>

          <label class="mr-2">Environment ({{environments.length > 0 ? environments.length-1 : 0}})</label>
          <select class="custom-select custom-select-sm mr-2" v-model="environment" @change="plot">
            <option v-for="item in environments" :key="item">{{item}}</option>
          </select>

          <label class="mr-2">Variables ({{variables.length}})</label>
          <select class="custom-select custom-select-sm mr-2" v-model="variable" @change="plot">
            <option v-for="item in variables" :key="item">{{item}}</option>
          </select>                    
        
          <label>Parameters ({{parameters.length}})</label>
        </form>
            
        <form class="form-inline">            
          <label class="mr-2">X</label>
          <select class="custom-select custom-select-sm mr-2" v-model="x" @change="plot">
            <option value="time">Time</option>
            <option value="__system">System ({{systems.length-1}})</option>
            <option value="__environment">Environment ({{environments.length-1}})</option>
            <option v-for="item in parameters" :key="item.key" v-bind:value="item.key">{{item.key}} ({{item.values.length}})</option>
          </select>
               
          <label class="mr-2">Y</label>

          <div class="form-checkbox form-check-inline mr-2">        
            <input type="checkbox" class="form-check-input" v-model="y_logscale" @change="plot">
            <label class="form-check-label">Log scale</label>
          </div>

          <div class=" form-checkbox form-check-inline mr-2">
            <input type="checkbox" class="form-check-input" v-model="y_q1_median_q3" :disabled="x == 'time'" @change="plot">
            <label class="form-check-label">Q1-Median-Q3</label>
          </div>                
            
          <label class="mr-2">Color</label>
          <select class="custom-select custom-select-sm mr-2" v-model="color" @change="plot">
            <option value="">(unspecified)</option>
            <option value="__system">System ({{systems.length-1}})</option>
            <option value="__environment">Environment ({{environments.length-1}})</option>
            <option v-for="item in parameters" :key="item.key" v-bind:value="item.key">{{item.key}} ({{item.values.length}})</option>
          </select>

          <label class="mr-2">Shape</label>
          <select class="custom-select custom-select-sm mr-2" v-model="shape" @change="plot">
            <option value="">(unspecified)</option>
            <option value="__system">System ({{systems.length-1}})</option>
            <option value="__environment">Environment ({{environments.length-1}})</option>
            <option v-for="item in parameters" :key="item.key" v-bind:value="item.key">{{item.key}} ({{item.values.length}})</option>
          </select>
        </form>
      </div>
    </div>
            
    <div class="d-flex flex-row flex-grow-1 h-100">
      <div class="d-flex card shadow m-1 p-2 col-7">
        <div id="viz"></div>
      </div>
      <div class="d-flex flex-column flex-grow-1 w-100">
          <div id="clipboard" class="d-flex card shadow m-1 p-2">
            <a :href="$options.api_server + clipboard_path">{{clipboard_path}}</a>
          </div>
          <div class="d-flex card shadow m-1 p-2 flex-grow-1">
            <textarea class="h-100" v-model="visible_def"></textarea>
          </div>
      </div>
    </div>

  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { Spec, Axis, Scale, Signal, Transforms, ValuesData } from 'vega-typings';
import embed from 'vega-embed';
import axios from 'axios';

const BASEURL = 'http://localhost:7777';

export default defineComponent({
  name: 'ReframeDashboard',
  // Values that should not be reactive
  api_server: null,
  api_basepath: null,
  current_records: null,
  plot_spec: null,

  data(){
    return{        
      fetching_data: false,
      groups: [],
      tests: [],      
      systems: [],
      environments: [],
      variables: [],
      parameters: [],
      group: null,
      test: null,
      system: null,
      environment: null,
      variable: null,
      value_name: '',
      value_unit: '',
      x: 'time',
      y_logscale: false,
      y_q1_median_q3: false,
      color: '__system',
      shape: '__environment',
      //size: '',             // not implemented
      visible_def: null,
      clipboard_path: '(clipboard)'
    }
  },
  async mounted() {      
      let src = await axios(`${BASEURL}/reframe-groups`)
      this.groups = src.data;    
  },
  watch:{
  },
  methods:{
    async groupChanged() {
      let src = await axios(`${BASEURL}/reframe-tests/${this.group}`)
      this.tests = src.data
    },
    async testChanged() {      
      // get updated records data
      this.fetching_data = true;
      let src = await axios(`${BASEURL}/reframe-records/${this.group}/${this.test}`)  
      this.fetching_data = false;
      
      let data = src.data;          
      
      this.$options.api_server = data.api_server;
      this.$options.api_basepath = data.api_basepath;

      this.$options.current_records = data.records;
      this.value_name = data.records[0]['pv_name'];
      this.value_unit = data.records[0]['pv_unit'];
      
      this.systems = data.systems;
      this.systems.unshift('*');
      this.environments = data.environments;
      this.environments.unshift('*');
      console.log(data.variables);
      if (data.variables[0] == 'avg' && data.variables[1] == 'max' && data.variables[2] == 'min')
      {
        this.variables = ['min', 'avg', 'max'];   // ;-)
        this.variable = 'avg';
      }
      else
      {
        this.variables = data.variables;      
        this.variable = data.variables[0];
      }
      
      this.system = '*';
      this.environment = '*';
      
      this.parameters = data.parameters;
      
      this.plot();
    },
    async plot(){

      let plot_spec : Spec = {
        $schema: 'https://vega.github.io/schema/vega/v5.json',
        "padding": 5,
        "data": null,
      }      
      
      let signals : Array<Signal> = [
        { "name": "plotHeight", "value": 60 }
      ]

      let transforms : Array<Transforms> = [
        {'type': 'collect', 'sort': {'field': '@timestamp'}},
        {'type': 'filter', 'expr': `datum.pv_name == "${this.variable}"`},
        {'type': 'formula', 'expr': 'timeFormat(datum["@timestamp"], "%Y-%m-%d %H:%M:%S")', 'as': 'date_as_string'}
      ]
        
      if (this.system != '*')
        transforms.push({'type': 'filter', 'expr': `datum.__system == "${this.system}"`})
      if (this.environment != '*')
        transforms.push({'type': 'filter', 'expr': `datum.__environment == "${this.environment}"`})
      if (this.x != 'time')
      {
        // For fixing datapoints in Y with beeswarm plot
        transforms.push({'type':'formula', 'as':'fy', 'expr':'datum.pv_value'})
      }

      let data_spec : Array<ValuesData> = [
        {
          'name': 'records',
          'format': {
            'type': 'json',
            // "@timestamp": "2021-09-20T16:14:09+02:00" 
            'parse': {'@timestamp': 'date'}
            // XXX this doesn't work although the docs say so. it turns the date into
            // a string field instead of a Date value
            //'parse': {'@timestamp': "date:'%Y-%m-%dT%H:%M:%S%Z'"}
          },
          'transform' : transforms,
          'values': null,
        }
      ]      

      let yscale : Scale = null;

      if (this.y_logscale)
      {
        yscale = {
          'type': 'log', 
          'zero': false,
          'name': 'y',
          'range': 'height',
          'nice': true,                  
          'domain': {'data': 'records', 'field': 'pv_value'}
        }
      }
      else      
      {
        yscale = {
          'type': 'linear', 
          'zero': true,
          'name': 'y',
          'range': 'height',
          'nice': true,                  
          'domain': {'data': 'records', 'field': 'pv_value'}
        }
      }

      let scales_spec : Array<Scale> = [
        yscale
      ]     

      let axes_spec : Array<Axis> = [
        {
          'orient': 'left', 
          'scale': 'y',
          'title': `${this.value_name} (${this.value_unit})`
        }
      ]        
        
      // Marks and legends depend on the values plotted  
        
      let marks_spec = []
      let legends_spec = []        
      let color_spec = {}        
      let shape_spec = {}
      
      if (this.color != '')
      {        
        color_spec = {scale: 'color', field: this.color};
        
        let title = this.color;
        if (this.color == '__system')
          title = 'System';
        else if (this.color == '__environment')
          title = 'Environment';
        
        legends_spec.push({     
            // stroke (line) color
            stroke: 'color',  
            symbolType: 'stroke',                    
            title: title
        })
        
        scales_spec.push({
            name: 'color',
            type: 'ordinal',          
            domain: {data: 'records', field: this.color},
            range: 'category'                    
        })                   
      }
        
      if (this.shape != '')
      {
        shape_spec = {scale: 'shape', field: this.shape};
        
        let title = this.shape;
        if (this.shape == '__system')
          title = 'System';
        else if (this.shape == '__environment')
          title = 'Environment';        
        
        legends_spec.push({
            shape: 'shape',
            symbolType: 'circle',
            title: title
        })
        
        scales_spec.push({
            name: 'shape',
            type: 'ordinal',
            domain: {'data': 'records', 'field': this.shape},
            // Use custom range, as otherwise we always get circles and squares,
            // which look too much alike
            range: ['circle', 'triangle', 'cross', 'diamond', 'square']
        })                   
      }        
      
      // Marks
        
      if (this.x == 'time')
      {
        // Lines over time
        
        scales_spec.push({
          'name': 'x',
          'type': 'time',
          'range': 'width',
          'domain': {'data': 'records', 'field': '@timestamp'}
        });
        
        axes_spec.push({
          'orient': 'bottom', 
          'scale': 'x',
          'format': '%d/%m/%y'
        });
        
        let groupby = Array.from(Object.keys(this.parameters));
        groupby.push('__system');
        groupby.push('__environment');                
        
        let line_enter_spec = {
          x: {scale: 'x', field: '@timestamp'},
          y: {scale: 'y', field: 'pv_value'},
          strokeWidth: {'value': 2},
          tooltip: {'signal': '{pv_value: datum.pv_value, timestamp: datum.date_as_string, url: datum.url}'}
        };

        let shape_enter_update_spec = {
          x: {scale: 'x', field: '@timestamp'},
          y: {scale: 'y', field: 'pv_value'},
          strokeWidth: {'value': 2},
          size: {'value': 30},
          tooltip: {'signal': '{pv_value: datum.pv_value, timestamp: datum.date_as_string, url: datum.url}'}
        };
        
        if (this.color != '')
        {
          line_enter_spec['stroke'] = color_spec;
          shape_enter_update_spec['stroke'] = color_spec;
          shape_enter_update_spec['fill'] = color_spec;          
        }

        if (this.shape != '')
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
              {
                type: 'line',
                from: {data: 'grouped_series'},
                encode: {                            
                  enter: line_enter_spec
                }
              },
              {
                type: 'symbol',  
                from: {'data': 'grouped_series'},
                encode: {
                  enter: shape_enter_update_spec,
                  update: shape_enter_update_spec,
                  hover: {
                    stroke: {value: 'rgb(255,0,255)'},
                    fill: {value: 'rgb(255,0,255)'},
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
        
        scales_spec.push({
          'name': 'x',
          'type': 'band',
          'domain': {
            'data': 'records',
            'field': this.x,
            'sort': true
          },
          'range': 'width'
        })
        
        let title = this.x;
        if (this.x == '__system')
          title = 'System';
        else if (this.x == '__environment')
          title = 'Environment';        
        
        axes_spec.push({ 
          "orient": "bottom", 
          "scale": "x", 
          "title": title 
        })
        
        let enter_spec = {
          xfocus: {scale: 'x', field: this.x, band: 0.5},
          fy: {scale:'y', field:'fy'},
          tooltip: {signal: '{pv_value: datum.pv_value, timestamp: datum.date_as_string, url: datum.url}'},
          size: {value: 60}
        };

        let update_color;
        
        if (this.color)
        {
          enter_spec['fill'] = {scale: 'color', field: this.color};
          update_color = {scale: 'color', field: this.color};
        }
        else
        {
          enter_spec['fill'] = {value: 'black'}  // XXX
          update_color = { value: 'black'};
        }
          
        if (this.shape)
          enter_spec['shape'] = {scale: 'shape', field: this.shape};
          
        let node_marks = {
          name: 'nodes',
          type: 'symbol',
          from: {'data': 'records'},
          encode: {
            enter: enter_spec,
            hover: {
                stroke: {value: 'rgb(255,0,255)'},
                fill: {value: 'rgb(255,0,255)'},
                size: {value: 100}
            },
            update: {
              fy: {scale:'y', field:'fy'},
              fill: update_color,
              stroke: update_color,
              size: {value: 60}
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
          
        if (this.y_q1_median_q3)
        {
          marks_spec = [

            // Original beeswarm points
            node_marks,
            
            {
              'type': 'group',

              'from': {
                'facet': {
                  'name': 'grouped',
                  'data': 'records',          
                  'groupby': this.x
                }
              },
            
              'data': {
                'name': 'summary',
                'source': 'grouped',
                'transform': [
                  {
                    'type': 'aggregate',
                    'fields': ['pv_value', 'pv_value', 'pv_value', 'pv_value', 'pv_value'],
                    'ops': ['min', 'q1', 'median', 'q3', 'max'],
                    'as': ['min', 'q1', 'median', 'q3', 'max']
                  }
                ]
              },

              'encode': {
                'enter': {
                  'xc': {'scale': 'x', 'field': this.x, 'band': 0.5},
                  'width': {'signal': 'plotHeight'},
                  'height': {'signal': 'height'}
                }
              },
              
              'marks': [              
                // Q1 - Q3 box
                {
                  'type': 'rect',
                  'from': {'data': 'summary'},
                  'encode': {
                    'enter': {
                      'stroke': {'value': 'black'},
                      'strokeWidth': {'value': 1},
                      'tooltip': {'signal': '{median: datum.median, q3: datum.q3, q1: datum.q1}'}
                    },
                    'update': {
                      'xc': {'signal': 'plotHeight / 2'},
                      'width': {'value': 100},
                      'y': {'scale': 'y', 'field': 'q3'},
                      'y2': {'scale': 'y', 'field': 'q1'}
                    }
                  }
                },
                
                // Median line (drawn as thin box)
                {
                  'type': 'rect',
                  'from': {'data': 'summary'},
                  'encode': {
                    'enter': {
                      'fill': {'value': 'black'},
                      'height': {'value': 1}
                    },
                    'update': {
                      'xc': {'signal': 'plotHeight / 2'},
                      'width': {'value': 100},
                      'y': {'scale': 'y', 'field': 'median'}
                    }
                  }
                }
              ]
            }
          ]
        }
      }    

      plot_spec.signals = signals
      plot_spec.data = data_spec
      plot_spec.scales = scales_spec
      plot_spec.axes = axes_spec            
      plot_spec.marks = marks_spec            
      plot_spec.legends = legends_spec      
               
      // Set text area version of the spec (which is slightly different from what we really use)
      this.visible_def = JSON.stringify(plot_spec, null, 2);
      
      // Actually use the (already loaded) data
      (plot_spec.data[0] as ValuesData).values = this.$options.current_records;
      
      this.$options.plot_spec = plot_spec;
      this.draw();
    },
    async draw(){
      let spec = this.$options.plot_spec
      spec.width = 750
      spec.height = 600
      spec.autosize = 'none'
      spec.padding = {"left": 100, "right": 120, "top": 60, "bottom": 100}
      
      console.log('drawing', spec);

      await embed('#viz', spec).then(result => {
        // XXX listens to way too many events :-/
        result.view.addEventListener('click', (event, item) => {
          console.log('CLICK', event, item);
          if (item && item.datum)
            this.clipboard_path = item.datum.url; 
        });
      }).catch(console.warn);
    }
  }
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
textarea{
  width: 100%;
  height: 600px;
  padding: .5rem;
  border:none;
  border-left:1px solid #ddd;
  color:#000;
}
input{
  width: 100%;
}
#viz{
  overflow: hidden;
}

input[type="checkbox"]
{
  display: inline-block;
  width: auto;
}

</style>

