<template>
  <div class="d-flex justify-content-center align-items-center flex-column w-100 h-100" id="pplot">
    <div v-if="keys.length != 0" class="d-flex justify-content-center align-items-center flex-row">
      <p class="mb-0 mr-1">Color coded value: </p>
      <select class="form-select mr-2" v-model="keyz">
        <template :key="key" v-for="key in keys">
          <option :value="key">{{ key }}</option>
        </template>
      </select>
    </div>
    <strong v-if="plotData.length == 0">No data to show!</strong>
    <div ref="plotRoot" class="d-flex justify-content-center align-items-center flex-column w-100 h-100">
      <svg id="svg-content" v-show="plotData.length != 0"></svg>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, onMounted, watch, toRefs, ref } from 'vue';
import * as d3 from "d3";
import legend from "../utils/d3-legend"
import { cars } from '../assets/data'

export default defineComponent({
  name: 'ParallelPlot',
  props: {
    plotData: {
        type: Array,
        default: ()=>[],
    },
  },
  setup(props){
    let width = 1200
    let height = 450

    const plotRoot = ref(null)

    const margin = ({top: 30, right: 20, bottom: 30, left: 60})    

    let keys = ref([])
    const keyz = ref('') 

    const brushWidth = 50

    const deselectedColor = "#ddd"

    const colors = d3.interpolateBrBG

    let x = undefined

    let y = undefined

    let z = undefined

    const line = d3.line<[string,number]>()
      .defined((d) => d[1] != null)
      .x((d) => x(String(d[0])))
      .y((d) => y.get(String(d[0]))(d[1]))    

    let svg : d3.Selection<SVGSVGElement, unknown, HTMLElement, unknown> = undefined;
    let paths : d3.Selection<SVGGElement, any, HTMLElement, unknown> = undefined;
    let axis : d3.Selection<SVGGElement, any, HTMLElement, unknown> = undefined;

    let brush : any = undefined; 

    const selections = new Map();

    let movingUp = false;

    function brushed({target,type,selection,sourceEvent}, key) {
      
      if (selection === null) selections.delete(key);
      else{
        if(selection[1]-selection[0] < 10 && type =='end' && sourceEvent != null){
          selection = movingUp ? [selection[1]-10, selection[1]] : [selection[0], selection[0]+10]
          axis
            .selectAll<SVGGElement, string>(".axis")
            .each((d,i,n)=>{
              if(d == key){
                d3.select(n[i]).call(brush.move, selection)
              }
            })
        }
        selections.set(key, selection.reverse().map(y.get(key).invert));          
      } 

      const selected : any[] = [];
      paths
        .selectAll<SVGPathElement, any>("path")
        .each(function(d,i,n) {
          const active = Array.from(selections).every(([key, [min, max]]) => d[key] >= min && d[key] <= max);
          d3.select(n[i]).style("stroke", active ? z(d[keyz.value]) : deselectedColor);
          if (active) {
            d3.select(n[i]).raise();
            selected.push(d);
          }
        });

      movingUp = sourceEvent ? sourceEvent.movementY < 0 : movingUp;
    }

    onMounted(() => {
      width = plotRoot.value.offsetWidth
      height = plotRoot.value.offsetHeight - 10 // Remove small margin

      brush = d3.brushY ()
          .extent([
            [-(brushWidth / 2), margin.top - 3],
            [(brushWidth / 2), height - margin.bottom + 3 ]
          ])
          .on("start brush end", brushed);

      svg = d3.select<SVGSVGElement, unknown>('#svg-content')
        .attr("viewBox", `0, 0, ${width}, ${height}`)
        .attr("preserveAspectRatio", "xMinYMin meet")
        .classed('svg-content',true);

      paths = svg.append("g")
          .attr("fill", "none")
          .attr("stroke-width", 1.5)
          .attr("stroke-opacity", 0.4)

      axis = svg.append("g")
    })

    watch(()=> props.plotData as Array<any>, (pd : Array<any>)=>{
      if(pd.length != 0){      
        selections.clear()
        keys.value = Object.keys(pd[0])
        keyz.value = keys.value[0] 

        x = d3.scalePoint(keys.value, [margin.left, width - margin.right])
        y = new Map(Array.from(keys.value, key => [key, d3.scaleLinear<number,number>(d3.extent(pd, d => d[key]), [height - margin.bottom, margin.top])]))

        axis
          .selectAll<SVGGElement, string>(".axis")
          .remove()

        axis
          .selectAll<SVGGElement, string>(".axis")
          .data(keys.value)
          .join("g")
            .classed('axis', true)
            .attr("transform", d => `translate(${x(d)},0)`)
            .each((d, i, n)=>{ d3.select<SVGGElement, number>(n[i] as SVGGElement).call(d3.axisLeft<number>(y.get(d)).tickFormat(d3.format("~s")))})
            .call(g => g.append("text")
              .attr("x", 0)
              .attr("y", margin.top-5)
              .attr("text-anchor", "start")
              .attr("fill", "currentColor")
              .text(d => d))
            .call(g => g.selectAll("text")
              .clone(true).lower()
              .attr("fill", "none")
              .attr("stroke-width", 5)
              .attr("stroke-linejoin", "round")
              .attr("stroke", "white"))
            .call(brush);

        updatePlot()
      }
    })

    watch(keyz, (newkeyz : string, oldkeyz :string)=>{
      updatePlot()
    })

    function updatePlot(){
      let pd : Array<any> = props.plotData as Array<any>

      if(pd.length != 0){      
        z = d3.scaleSequential(y.get(keyz.value).domain().reverse(), colors)

        d3.select('#legend').remove()
        d3.select<SVGSVGElement,unknown>('#pplot').call(legend,{color: z, title: keyz.value})

        paths
          .selectAll<SVGPathElement, any>("path")
          .data(pd.slice().sort((a:any, b:any) => d3.ascending(a[keyz.value], b[keyz.value])))
          .join("path")
            .attr("stroke", (d:any) => z(d[keyz.value]))
            .attr("d", (d:any) => line(d3.cross<string,number,[string,number]>(keys.value, [d], (key, d) => [key, d[key]])))
            .call(g => g.append("svg:title")
              .text((d:any)=>d['job_id'])
              );
      }
    }

    return { keyz,keys, plotRoot }
  }
});
</script>

<style lang="scss">
  .svg-content {
  }
</style>

<style scoped lang="scss">

#pplot{
  display: inline-block;
  position: relative;
  width: 100%;
  height: 100%;
  vertical-align: top;
  overflow: hidden;
}

</style>
