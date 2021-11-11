<template>
  <div id="app">
  
    <header>
    
      <b>Group</b>
      <select v-model="group" @change="groupChanged">
        <option v-for="item in groups" :key="item">{{item}}</option>
      </select>
        
      <b>Test</b>
      <select v-model="test" @change="testChanged">
        <option v-for="item in tests" :key="item">{{item}}</option>
      </select>
      
      <b>System</b>
      <select v-model="system" @change="this.plot()">
        <option>*</option>
        <option v-for="item in systems" :key="item">{{item}}</option>
      </select>

      <b>Environments</b>
      <select v-model="environment" @change="this.plot()">
        <option>*</option>
        <option v-for="item in environments" :key="item">{{item}}</option>
      </select>
        
      <b>Variables</b>
      <select v-model="variable" @change="this.plot()">
        <option v-for="item in variables" :key="item">{{item}}</option>
      </select>                    
        
    </header>  
        
    <header>        
      <button style="background-color:lightgreen" @click="this.plot()">Re-plot</button>              
        
      <b>X</b>
      <select v-model="x" @change="this.plot()">
        <option value="time">Time</option>
        <option value="__system">System</option>
        <option value="__environment">Environment</option>
        <option v-for="item in parameters" :key="item">{{item}}</option>
      </select>

      <b>Color</b>
      <select v-model="color" @change="this.plot()">
        <option value="__system">System</option>
        <option value="__environment">Environment</option>
        <option v-for="item in parameters" :key="item">{{item}}</option>
      </select>

      <b>Shape</b>
      <select v-model="shape" @change="this.plot()">
        <option value="__system">System</option>
        <option value="__environment">Environment</option>
        <option v-for="item in parameters" :key="item">{{item}}</option>
      </select>
        
    </header>

    <div class="hor">
      <div id="viz"></div>
      <div class="edit">
        <textarea v-model="visible_def"></textarea>
      </div>
    </div>

  </div>
</template>

<script>
import { compile } from 'vega-lite'
import embed from 'vega-embed'
import axios from 'axios'

const BASEURL = 'http://localhost:7777'

export default {
  current_records: null,
  plot_spec: null,
  data(){
    return{        
      groups: ['OSU', 'GROMACS'],   // make dynamic based on server response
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
      x: 'time',
      color: null,
      shape: null,
      list: [['OSU', 'MPIInit']],
      visible_def: null,
      current:null,
      index:0,
    }
  },
  watch:{
  },
  methods:{
    prev(){
      this.index--
      this.current = this.list[this.index]
      this.plot()
    },
    next(){
      this.index++
      this.current = this.list[this.index]
      this.plot()
    },
    fromDrop(){
      this.index = this.list.indexOf(this.current)
      this.plot()
    },
    async groupChanged() {
      let src = await axios(`${BASEURL}/reframe-tests/${this.group}`)
      this.tests = src.data
    },
    async testChanged() {      
      // get updated records data
      let src = await axios(`${BASEURL}/reframe-records/${this.group}/${this.test}`)  
      let data = src.data;
      this.$options.current_records = data.records;
      this.systems = data.systems;
      this.environments = data.environments;
      this.variables = data.variables;      
      this.system = '*';
      this.environment = '*';
      this.variable = data.variables[0];
      
      let params = await axios(`${BASEURL}/reframe-parameters/${this.group}/${this.test}`);      
      this.parameters = Object.keys(params.data);
      
      this.plot();
    },
    async plot(){
      // get updated plot JSON            
      //let sys = '*';
      //if (this.system) sys = this.system;
      //let env = '*';
      //if (this.environment) env = this.environment;
        
        /*
      let url = `${BASEURL}/plot/${this.group}/${this.test}/${sys}/${env}/${this.variable}?x=${this.x}`
      if (this.color)
        url = url + `&color=${this.color}`
      if (this.shape)
        url = url + `&shape=${this.shape}`
      let src = await axios(url)
      let plot_spec = src.data;
        */
        
      let x_enc = {'field': '@timestamp', 'type': 'temporal', 'title': 'Time'}
      
      if (this.x == '__system' || this.x == '__environment')
          x_enc = {'field': this.x, 'type': 'ordinal'}
      else if (this.x == '__environment')
          x_enc = {'field': '__environment', 'type': 'ordinal', 'title': 'Environment'}
      else if (this.x != 'time')
      {
        // Assume parameter name
        x_enc = {'field': this.x, 'title': this.x }
      }
      
      if (this.x != 'time')
        x_enc['axis'] = {'labelAngle': -45};
        
      let encoding = {
        "x": x_enc,
        "y": {
          "field": "pv_value",
          "title": "Value",
          "type": "quantitative"
        }
      };
      
      if (this.color)
        encoding['color'] = {'field': this.color, 'type': 'nominal'}

      if (this.shape)
      {
        // Use custom scale range, as otherwise we always get circles and squares, 
        // which look too much alike
        encoding['shape'] = {'field': this.shape, 'type': 'nominal', 'scale': {'range': ["circle", "triangle", "cross", "diamond", "square"]}}
      }
        
      let plot_spec = {
        $schema: 'https://vega.github.io/schema/vega-lite/v5.json',
        "data": null,
          "encoding": encoding,
          "mark": {
            "type": "point",
            "size": 80,
            "filled": true,
            "opacity": 1
          },
      }
      
      let transforms = [
        {filter: `datum.__variable == '${this.variable}'`}
      ];
      
      if (this.system != '*')
      {
        // XXX doesn't work?
        transforms.push({'filter': `datum.__system == '${this.system}'`})
      }    
      
      if (this.x != 'time')
      {
        transforms.push({
          "type": "force",
          "iterations": 100,
          "static": true,
          "forces": [
            {"force": "collide", "iterations": 20, "radius": 8},
            {"force": "x", "x": "xfocus", "strength": 0.3}
          ]
        })
      }
      
      plot_spec['transforms'] = transforms;
      
      // Set text area version of the spec (which is slightly different from what we really use
      this.visible_def = JSON.stringify(plot_spec, null, 2);
      
      // Use the (already loaded) data
      plot_spec.data = {values: this.$options.current_records}
      
      // Convert from a Vega-lite to a Vega spec
      console.log(compile);
      let full_plot_spec = compile(plot_spec, {}).spec;
      console.log(full_plot_spec);
      
      this.$options.plot_spec = full_plot_spec;
      this.draw();
    },
    async draw(){
      let spec = this.$options.plot_spec
      spec.width = 800
      spec.height = 600
      spec.autosize = 'none'
      spec.padding = {"left": 100, "right": 120, "top": 60, "bottom": 100}

      const result = await embed('#viz', spec);
      console.log(result.view);
    }
  }
}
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
#app .hor > div{
  flex:1;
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

#app .hor > #viz{
  flex:1;
}
</style>
