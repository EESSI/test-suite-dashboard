<template>
  <div class="d-flex justify-content-center align-items-center flex-column w-100 h-100">
    <div ref="plotRoot" class="d-flex justify-content-center align-items-center flex-column w-100 h-100">
      <svg :id="`svg-content-${plotuuid}`"></svg>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, onMounted, watch, toRefs, ref, PropType } from 'vue';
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

    const margin = ({top: 0, right: 50, bottom: 50, left: 20})    

    const plotuuid = ref(uuidv4());

    let x = undefined

    const xAxis = g => g
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x).ticks(null,"%"))
      .call(g => g.append("text")    
          .classed("plot-text-label", true)      
          .attr("x", width)
          .attr("y", margin.bottom - 10)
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
        let series = d3.stack<DataFormat>().keys(['cpu', 'gpu', 'ram', 'other'])([pd])
            .map(d => (d.forEach((v : any) => v.key = d.key), d))

        let color = d3.scaleOrdinal()
          .domain(series.map(d => d.key))
          .range(d3.schemeAccent)
          .unknown("#ccc")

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
                .call(g=>g.append('text')
                  .classed("plot-text-tick", true)      
                  .attr("x", d => x(d[0]) +  ((x(d[1]) - x(d[0])) / 2))
                  .attr("y", ((height - margin.bottom - margin.top)/2))
                  .attr("fill", "currentColor")
                  .attr("text-anchor", "middle")
                  .attr("dominant-baseline", "middle")
                  .text((d : any) =>{
                    return x(d[1]) - x(d[0]) > 0 ? d.key : '';
                  } ));
      }
      svg.selectAll(".tick text")
          .classed("plot-text-tick", true)      
    }

    return { plotRoot, plotuuid }
  }
});
</script>

<style lang="scss">
</style>
