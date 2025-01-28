<template>
  <div class="d-flex justify-content-center align-items-center flex-column w-100 h-100">
    <div ref="plotRoot" class="d-flex justify-content-center align-items-center flex-column w-100 h-100">
      <svg :id="`svg-content-${plotuuid}`"></svg>
    </div>
    <div class="position-absolute d-flex w-100 h-100 justify-content-center align-items-center"  :class="{'blocked':faultyData}" v-if="faultyData">
      <div class="alert alert-warning">
        <strong>The combined power (CPU, DRAM, GPU) exceeds the total DC power measured. This indicates faulty data.</strong>  
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, onMounted, watch, toRefs, ref, PropType, computed } from 'vue';
import * as d3 from "d3";
import { v4 as uuidv4 } from 'uuid';

interface DataFormat {
  name:string, 
  cpu:number,
  gpu:number,
  ram:number,
  other:number
}

export default defineComponent({
  name: 'NormalizedPercentageBar',
  props: {
    percentageData: {
        type: Object as PropType<DataFormat>,
        default: undefined,
    },
  },
  setup(props){
    let width = 1200
    let height = 450

    const plotRoot = ref(null)

    const margin = ({top: 20, right: 20, bottom: 20, left: 20})    

    const plotuuid = ref(uuidv4());

    const keys = ['cpu', 'gpu', 'ram', 'other']

    const colors = d3.schemeCategory10.slice(1)
    colors.splice(1,2)

    const color = d3.scaleOrdinal()
          .domain(keys)
          .range(colors)
          .unknown("#ccc")

    const faultyData = computed(()=>{
      return Object.values(props.percentageData).find((v)=>v<0)
    })

    let x = undefined

    const xAxis = g => g
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x).ticks(5,"%"))
      .call(g => g.append("text")    
          .classed("plot-text-label", true)      
          .attr("x", width - margin.right - 15)
          .attr("y", margin.bottom-3)
          .attr("fill", "currentColor")
          .attr("text-anchor", "end")
          .text(`Percentage (%) →`))

    let svg : d3.Selection<SVGSVGElement, unknown, HTMLElement, unknown> = undefined;
    let bar : d3.Selection<SVGGElement, any, HTMLElement, unknown> = undefined;

    onMounted(() => {
      width = plotRoot.value.offsetWidth
      height = plotRoot.value.offsetHeight - 10 // Remove small margin

      svg = d3.select<SVGSVGElement, unknown>(`#svg-content-${plotuuid.value}`)
        .attr("viewBox", `0, 0, ${width}, ${height}`)
        .attr("preserveAspectRatio", "xMinYMin meet")
        .classed('svg-content',true);

      svg.append("g")
        .attr("transform", `translate(${margin.left},0)`)
        .classed("plot-text-legend", true)
        .selectAll("g")
        .data(keys)
        .join("g")
          .attr("transform", (d,i)=>`translate(${i*45},0)`)
          .call(g=> g.append("text")
            .attr("transform", "translate(17,3)")
            .attr("dominant-baseline", "hanging")
            .attr("fill", "currentColor")
            .text(d=>d != 'other'?d.toUpperCase():d))
          .call(g=> g.append("rect")
            .attr("height", 15)
            .attr("width", 15)
            .attr("fill",(d:string):any => color(d)))

      x = d3.scaleLinear()
      .domain([0, 1]).nice()
      .range([margin.left, width - margin.right])

      svg.append("g")   
        .classed('axes',true)
        .call(xAxis);

      bar = svg.append("g")

      svg.selectAll(".tick text")
        .classed("plot-text-tick", true)      

      updatePlot(props.percentageData as DataFormat)
    })

    watch(()=> props.percentageData as DataFormat, updatePlot)

    function updatePlot(pd : DataFormat){
      if(pd){     
        let series = d3.stack<DataFormat>().keys(keys)([pd])
            .map(d => (d.forEach((v : any) => v.key = d.key), d))

        bar.selectAll('.barplot').remove()

        bar        
          .selectAll<SVGGElement, any>(".barplot")
            .data(series)
            .join("g")
              .classed('barplot',true)
              .attr("fill", (d:any) :any => color(d.key as string))
              .selectAll("g")
              .data(d => d)
              .join("g")
                .call(g=>g.append('rect')
                  .attr("x", d => x(d[0]))
                  .attr("y", margin.top)
                  .attr("height", height - margin.bottom - margin.top)
                  .attr("width", d => x(d[1]) - x(d[0])))
      }
      svg.selectAll(".tick text")
          .classed("plot-text-tick", true)      
    }

    return { plotRoot, plotuuid, faultyData }
  }
});
</script>

<style lang="scss">

</style>
