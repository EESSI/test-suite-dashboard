<template>
  <div id="app">
  
    <header>
      Group:
      <select v-model="group" @change="groupChanged">
        <option v-for="item in groups" :key="item">{{item}}</option>
      </select>
        
      Test:
      <select v-model="test" @change="testChanged">
        <option v-for="item in tests" :key="item">{{item}}</option>
      </select>
      
      System:
      <select v-model="system" @change="this.plot()">
        <option>*</option>
        <option v-for="item in systems" :key="item">{{item}}</option>
      </select>

      Environments:
      <select v-model="environment" @change="this.plot()">
        <option>*</option>
        <option v-for="item in environments" :key="item">{{item}}</option>
      </select>
        
      Variables:
      <select v-model="variable" @change="this.plot()">
        <option v-for="item in variables" :key="item">{{item}}</option>
      </select>    

      X:
      <select v-model="x" @change="this.plot()">
        <option value="time">Time</option>
        <option value="__system">System</option>
        <option value="__environment">Environment</option>
        <option v-for="item in parameters" :key="item">{{item}}</option>
      </select>

      Color:
      <select v-model="color" @change="this.plot()">
        <option value="time">Time</option>
        <option value="__system">System</option>
        <option value="__environment">Environment</option>
        <option v-for="item in parameters" :key="item">{{item}}</option>
      </select>

      Shape:
      <select v-model="shape" @change="this.plot()">
        <option value="time">Time</option>
        <option value="__system">System</option>
        <option value="__environment">Environment</option>
        <option v-for="item in parameters" :key="item">{{item}}</option>
      </select>
            
      <button @click="this.plot()">Re-plot</button>      
        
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
import embed from 'vega-embed'
import axios from 'axios'

const BASEURL = 'http://localhost:7777'

export default {
  current_records: null,
  plot_spec: null,
  data(){
    return{        
      groups: ['OSU', 'GROMACS'],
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
      let sys = '*';
      if (this.system) sys = this.system;
      let env = '*';
      if (this.environment) env = this.environment;
      let url = `${BASEURL}/plot/${this.group}/${this.test}/${sys}/${env}/${this.variable}?x=${this.x}`
      if (this.color)
        url = url + `&color=${this.color}`
      if (this.shape)
        url = url + `&shape=${this.shape}`
      let src = await axios(url)
      let plot_spec = src.data;
      this.visible_def = JSON.stringify(plot_spec, null, 2);
      // hack the plot specification to use the (already loaded) data
      plot_spec.data = {values: this.$options.current_records}
      this.$options.plot_spec = plot_spec;
      this.draw();
    },
    async draw(){
      let spec = this.$options.plot_spec
      spec.width = 'container'
      spec.height = 'container'

      await embed('#viz', spec, {actions:false})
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
  justify-content: space-between;  
  padding: .5rem;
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
  height: 100%;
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
