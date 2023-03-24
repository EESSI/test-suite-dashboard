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
                  <select class="custom-select custom-select-sm mr-2" v-model="y_variable" @change="plot">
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
                  <select class="custom-select custom-select-sm mr-2" v-model="color_variable" @change="plot">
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
                  <select class="custom-select custom-select-sm mr-2" v-model="shape_variable" @change="plot">
                    <option :value="null">(unspecified)</option>
                    <option value="__system">System ({{systems.length}})</option>
                    <option value="__toolchain">Toolchain ({{toolchains.length}})</option>
                    <option v-for="item in parameters" :key="item.key" v-bind:value="item.key">{{item.key}} ({{item.values.length}})</option>
                  </select>
                </td>
              </tr>
            </table>

          </div>

          <div class="d-flex card shadow flex-grow-0 m-1 p-1">
            <div class="d-flex mt-1 mb-1 mr-0">
                <button class="btn btn-sm w-1 m-0 btn-dark mr-1" style="width:170px;" @click="saveAs(serialize_svg(),'export.svg')">Save to SVG</button>
                <button class="btn btn-sm w-1 m-0 btn-dark mr-1" style="width:170px;" @click="rasterize('image/png').then(b => saveAs(b, 'export.png'))">Save to PNG</button>
                <button class="btn btn-sm w-1 m-0 btn-dark" style="width:170px;" @click="rasterize('image/jpeg').then(b => saveAs(b, 'export.jpg'))">Save to JPG</button>
            </div>
          </div>      

          <!--div id="clipboard" class="d-flex card shadow m-1 p-0">
            <a :href="$options.api_server + clipboard_path">{{clipboard_path}}</a>
          </div-->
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
import * as d3 from "d3";
import * as d3_array from "d3-array";
import { saveAs } from "file-saver";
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
    const y_variable = ref(null)
    const y_unit = ref('');
    const x = ref('time')
    const y_logscale = ref(false)
    const y_q1_median_q3 = ref(false)
    const color_variable = ref('__system')
    const shape_variable = ref('__toolchain')
    const visible_def = ref(null);
    const clipboard_path = ref('(clipboard)')
    let currentPlotSpec = null;
    const parameterValues = ref(new Map<string,string[]>());

    const plot_width = 1200;
    const plot_height = 700;

    const plot_margin_top = 50; 
    const plot_margin_bottom = 40;
    const plot_margin_left = 80;
    const plot_margin_right = 200;

    const graph_width = plot_width - plot_margin_left - plot_margin_right;
    const graph_height = plot_height - plot_margin_bottom - plot_margin_top;

    // Well-defined (and fixed) colors per system node type and toolchain, for consistency and easy interpretation
    const system_type_order = ['snellius:thin', 'snellius:fat', 'snellius:gpu', 'snellius:himem_4tb', 'snellius:himem_8tb'];
    const system_type_colors = ['#377eb8', '#984ea3', '#4daf4a', '#ff7f00', '#e41a1c'];
    // XXX handle colors for other types of data

    const toolchain_type_order = ['eb-foss', 'eb-intel', 'eb-foss-mpi', 'eb-intel-mpi'];
    // XXX assumes we won't plot eb-foss and eb-foss-mpi in the same graph, as they use the same color
    const toolchain_type_colors = ['#5cb200', '#0068b5', '#5cb200', '#0068b5'];
    // XXX handle other toolchains

    const symbol_size = 60;
    const symbol_order = [d3.symbolCircle, d3.symbolTriangle, d3.symbolCross, d3.symbolDiamond, d3.symbolSquare];

    const test_group = "OSU";
    const test_name = "MPIPt2PtBandwidth";

    // XXX make dynamic
    let x_value = "timestamp";
    //let x_value = "__system";
    //let y_value = "bandwidth";

    let title = "";
    let subtitle = "";
    //let x_label = x_value == "timestamp" ? "Time" : x_value;
    //let y_label = y_value;
    let log_scale_y = false;
    let statistics_box_plot = false;    // Only for beeswarm plot

    let all_records = [];
    let filtered_records = [];
    let filtered_parameters = [];

    let overall_time_extent = [0,0];
    let overall_x_categories = [];
    let overall_value_extent = [0,0];

    // Current plot domain (might be zoomed)
    let x_domain = overall_time_extent;
    let y_domain = overall_value_extent;

    // Unzoomed
    let full_x_domain = x_domain;
    let full_y_domain = x_domain;

    const x_range_time = [plot_margin_left, plot_width - plot_margin_right];    // [left, right]    
    let x_range_category;   // Depends on number of categories
    const y_range = [plot_height - plot_margin_bottom, plot_margin_top];        // [bottom, top]

    // X and Y scales
    let x_type = d3.scaleTime;
    let y_type = d3.scaleLinear;
    let x_scale = x_type([0,1], x_range_time);
    let y_scale = y_type([0,1], y_range);
    let brush_x_scale = x_type([0,1], x_range_time);
    let brush_y_scale = y_type([0,1], y_range);

    let svg = null;
    let x_axis = null;
    let y_axis = null;
    let brush_x_axis = null;
    let lines_group = null;
    let markers_group = null;
    let stats_group = null;
    let legend_group = null;
    let tooltip_div = null;

    let color_categories = [];
    let shape_categories = [];

    function groupChanged() {
      store.dispatch(`reframe/get_tests`, {'group':group.value})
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

            y_variable.value = variables.value[0];
            if (variables.value.find((e) => e == "time_run"))
              y_variable.value = "time_run";

            let params = new Map<string,string[]>();
            parameters.value.forEach(item => {
              params.set(item.key, toRaw(item.values));
            });
            parameterValues.value = params;

            plot();
          })
      });
    }

    // Create the D3 elements that make up the plot. These will get updated with
    // actual data later.
    function setup_plot()
    {
        console.log('setup_plot()');

        // Main svg holding the plot
        svg = d3.select("#viz").append("svg")
              .attr("width", plot_width)
              .attr("height", plot_height)
              .attr("viewBox", `0 0 ${plot_width} ${plot_height}`)
              .attr("style", "width: 100%; height: 100%")
              .style("background-color", "white")
              .style("-webkit-tap-highlight-color", "transparent")
              ;       

        //
        // Axes
        //

        x_axis = d3.axisBottom(x_scale);
        y_axis = d3.axisLeft(y_scale);

        let g_xaxis = svg.append("g")
          .attr("class", "axis")
          .attr("class", "x-axis")
          .attr("transform", `translate(0,${plot_height - plot_margin_bottom})`)      
          .call(x_axis)
          //.call(g => g.select(".domain").remove())            // Remove the horizontal line
          ;

        let g_yaxis = svg.append("g")
          .attr("class", "axis")
          .attr("class", "y-axis")
          .attr("transform", `translate(${plot_margin_left},0)`)      
          .call(y_axis)
          //.call(g => g.select(".domain").remove())            // Remove the vertical line
          ;    

        //
        // Tooltip for markers
        //

        tooltip_div = d3.select("#main-plot")
            .append("div")
            .attr("class", "tooltip")        
            .style("opacity", 0)
            .style("stroke", "none")
            .style("position", "fixed")
            .style("display", "block")
            ;

        tooltip_div
            .append("text")        
            .attr("class", "tooltip-text")
            ;   

        //
        // Clip path to clip away markers/lines outside of the plot when using zooming.
        // Slightly larger than graph area to not clip away markers spanning axes/sides
        //

        svg.append("clipPath")
              .attr("id", "clip")
          .append("rect")
              .attr("x", plot_margin_left-8)
              .attr("y", plot_margin_top-8)
              .attr("width", graph_width+2*8)
              .attr("height", graph_height+2*8)
              ;

        //
        // Main visual elements (clipped)
        //
        
        lines_group = svg.append("g")
            .attr("id", "lines")
            .attr("clip-path", "url(#clip)")
            ;

        markers_group = svg.append("g")
            .attr("id", "markers")
            .attr("clip-path", "url(#clip)")
            ;

        // Optional min-q1-median-q3-max indicator (beeswarm plot only)
        stats_group = svg.append("g")
            .attr("id", "stats")
            .attr("clip-path", "url(#clip)")
            ;

        //
        // Legend
        //
        
        legend_group = svg.append("g")
          .attr("id", "legend")
          .attr("class", "legend")
          .attr("transform", `translate(${plot_width-plot_margin_right+16},${plot_margin_top+16})`)
          ;

        // Title

        const title_group = svg.append("g")
            .attr("id", "title-group");

        title_group.append("text")
            .attr("id", "title")
            .attr("class", "title")
            .attr("text-anchor", "middle")
            .attr("x", plot_margin_left+graph_width/2)
            .attr("y", 20)
            ;

        title_group.append("text")
            .attr("id", "subtitle")
            .attr("class", "subtitle")
            .attr("text-anchor", "middle")
            .attr("x", plot_margin_left+graph_width/2)
            .attr("y", 40)
            ;
    }

    function sorted_unique_values(records, attribute)
    {
        return [...new Set(records.map(r => r[attribute]))].sort();
    }

    // Filter data, based on user selection
    function filter_data()
    {
        console.log('filter_data()')

        // Keep only records for the selected Y value
        console.log(`filtering ${currentRecords.value.length} records on variable "${y_variable.value}"`)
        console.log(currentRecords.value)
        let matching_records = currentRecords.value.filter(
            r => r.pv_name == y_variable.value
            // XXX debug:
            //&& r.__system == "snellius:thin"
            //&&  r.__toolchain == "eb-foss-mpi"
            //&& r.tp_constraint == "intra-node"
            ); 

        console.log(`${matching_records.length} records for variable ${y_variable.value}`);
        console.log(matching_records);

        // Throw out all records with null values    
        filtered_records = matching_records.filter(r => r.pv_value != null && !isNaN(+r.pv_value));
        console.log(`${filtered_records.length} records left with non-null/non-NaN pv_value`);
        console.log(filtered_records);

        // Determine value unit by looking at the first filtered record
        y_unit.value = matching_records[0].pv_unit;

        // Check which parameters are present and have a non-null value
        // XXX is it enough to only check the first record? probably not
        let params_present = new Set();
        filtered_records.forEach(function(record) 
        {
            for (const key in record)
            {
                if (!key.startsWith("tp_"))
                    continue;
                if (record[key])
                    params_present.add(key);
            }
        });

        filtered_parameters = Array.from(params_present).sort();
        console.log('filtered_parameters', filtered_parameters);

        // XXX UTC?
        // %Q = milliseconds since unix epoch, %s = seconds since unix epoch
        //const parse_timestamp = d3.timeParse("%Y-%m-%dT%H:%M:%S");
        overall_time_extent = d3.extent(filtered_records.map(r => r.timestamp));
        console.log('overall time extent', overall_time_extent);

        if (x_value != "timestamp")
        {
            overall_x_categories = sorted_unique_values(filtered_records, x_value);
            console.log('overall_x_categories', overall_x_categories);
        }

        overall_value_extent = d3.extent(filtered_records.map(r => +r.pv_value));
        console.log('overall value extent', overall_value_extent);

        // XXX update to actually occurring values in the filtered records!
        // XXX asserts len(shape_occurring_values) <= len(symbol_order), etc
        color_categories = sorted_unique_values(filtered_records, color_variable.value);
        console.log('color categories', color_categories);

        shape_categories = sorted_unique_values(filtered_records, shape_variable.value);
        console.log('shape categories', shape_categories);
    }

    function plot() 
    {
        console.log('plot()')

        // XXX Filter the test records based on system, toolchain and parameter values chosen by the user (if any)
        filter_data();

        /*
        // Need to find first record that matches current system, toolchain, variable setting,
        // to determine value unit
        // XXX the unit for each variable should really be provided by the API

        const unit_element = currentRecords.value.find(e => {        
          if ((system.value === null || e.__system == system.value)
              && (toolchain.value === null || e.__toolchain == toolchain.value)
              && e.pv_name == y_variable.value)
          {
              return e.pv_unit;
          }
        })
        
        // XXX For some reason, even when returning a string we still get
        // a proxy back from find()
        const current_unit = toRaw(unit_element).pv_unit;
        */

        title = `${test_group} &bull; ${test_name}`;
        subtitle = `${y_variable.value} (${y_unit.value})`;

        if (parameterValues.value)
        {
            Object.keys(parameterValues.value).forEach(param_name => {
              const param_value = parameterValues.value[param_name];
              if (param_value) {
                title += ` • ${toRaw(param_name)}=${toRaw(param_value)}`;
              }
            });
        }

        svg.select("#title")
            .html(title);
        svg.select("#subtitle")
            .html(subtitle);
    }

    function serialize_svg() 
    {
        // After https://observablehq.com/@mbostock/saving-svg
        const xmlns = "http://www.w3.org/2000/xmlns/";
        const xlinkns = "http://www.w3.org/1999/xlink";
        const svgns = "http://www.w3.org/2000/svg";

        // Assume svg is d3 object
        let svg_node = svg.node().cloneNode(true);

        /*
        XXX fix styling
        // Copy over CSS styling
        let style = d3.select('#svg-style').node().cloneNode(true);
        svg_node.insertBefore(style, svg_node.children[0]);

        // Update some attributes
        const fragment = window.location.href + "#";
        const walker = document.createTreeWalker(svg_node, NodeFilter.SHOW_ELEMENT);
        while (walker.nextNode()) {
          for (const attr of walker.currentNode.attributes) {
            if (attr.value.includes(fragment)) {
              attr.value = attr.value.replace(fragment, "#");
            }
          }
        }
        */

        svg_node.setAttributeNS(xmlns, "xmlns", svgns);
        svg_node.setAttributeNS(xmlns, "xmlns:xlink", xlinkns);

        // Serialize
        const serializer = new window.XMLSerializer;
        const string = serializer.serializeToString(svg_node);
        console.log(`serialize() returning ${string.length} bytes`);
        return new Blob([string], {type: "image/svg+xml"});
    }

    function rasterize(imgtype) 
    {
        let resolve, reject;
        const promise = new Promise((y, n) => (resolve = y, reject = n));
        const image = new Image;
        image.onerror = reject;
        image.onload = () => {
            const rect = svg.node().getBoundingClientRect();
            let canvas = document.createElement('canvas');
            canvas.width = plot_width;
            canvas.height = plot_height;
            const context = canvas.getContext('2d');//rect.width, rect.height);
            context.drawImage(image, 0, 0, rect.width, rect.height);
            context.canvas.toBlob(resolve, imgtype);
        };
        image.src = URL.createObjectURL(serialize_svg());
        return promise;
    }

    onMounted(() => {
      store.dispatch(`reframe/get_groups`)
      setup_plot()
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
      y_variable,
      y_unit,
      x,
      y_logscale,
      y_q1_median_q3,
      color_variable,
      shape_variable,
      visible_def,
      clipboard_path,
      groupChanged,
      testChanged,
      setup_plot,
      plot,
      serialize_svg,
      rasterize,
      saveAs,
      parameterValues
    } 

  } // setup()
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

