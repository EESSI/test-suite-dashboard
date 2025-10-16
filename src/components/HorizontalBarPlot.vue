<template>
  <div class="d-flex justify-content-center align-items-center flex-column w-100 h-100">
    <div ref="plotRoot" class="d-flex justify-content-center align-items-center flex-column w-100 h-100">
      <svg :id="`svg-content-${plotuuid}`"></svg>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, onMounted, watch, computed, toRefs, ref } from 'vue';
import { useStore } from 'vuex'
import * as d3 from "d3";
import pkg from 'uuid';
const {v4} = pkg;
import colors from '@/utils/colors'

interface DataFormat {
  name:string, 
  value:number
}

interface AxisFormat {
  name:string, 
  range:number[],
  units:string
}

export default defineComponent({
  name: 'HorizontalBarPlot',
  props: {
    barData: {
        type: Array<DataFormat>,
        default: ()=>[] as Array<DataFormat>,
    },
    axes: {
      type: Array<AxisFormat>,
      default: ()=>[] as Array<AxisFormat>,
    }
  },
  setup(props){
    const store = useStore()

    let width = 450
    let height = 450

    let barwidth = 20

    const plotRoot = ref(null)

    const margin = ({top: 30, right: 30, bottom: 0, left: 90})    

    const plotuuid = ref(v4());

    let xs = undefined

    let y = undefined

    const xAxes = (g,xscale,idx) => g
      .attr("transform", (d,i)=>{
        return `translate(0,${y(d.name)+barwidth})`
      })
      .call(d3.axisBottom(xscale).ticks(5,"~s"))
      .call(g => g.append("text")
          .classed("plot-text-label", true)         
          .attr("dominant-baseline", "hanging")
          .attr("x", width-margin.right)
          .attr("y", barwidth)
          .attr("fill", "currentColor")
          .attr("text-anchor", "end")
          .text((d)=>d.units ? `${d.units} →`: ''))

    const yAxis = g => g
      .attr("transform", `translate(${margin.left},${-barwidth/2})`)
      .call(d3.axisLeft(y).tickFormat((domainValue: any, index: number) => props.axes[index].name).tickSizeOuter(0))
      .call(g => g.select(".domain").remove())
      .call(g => {
        g.selectAll(".tick").select('line').remove()
      })

    let svg : d3.Selection<SVGSVGElement, unknown, HTMLElement, unknown> = undefined;
    let bars : d3.Selection<SVGGElement, any, HTMLElement, unknown> = undefined;

    onMounted(() => {
      width = plotRoot.value.offsetWidth
      height = plotRoot.value.offsetHeight - 10 // Remove small margin

      xs = (props.axes as Array<AxisFormat>).reduce((a,axis)=>{
          a[axis.name] = d3.scaleLinear()
            .range([margin.left, width - margin.right])
            .domain([axis.range[0], axis.range[1]]).nice()
          return a;
        },{})

      y = d3.scaleBand<string>()
              .domain((props.axes as Array<AxisFormat>).map((d)=>d.name))
              .range([height - margin.bottom, margin.top])
              .padding(0.1)
              .paddingOuter(0)

      svg = d3.select<SVGSVGElement, unknown>(`#svg-content-${plotuuid.value}`)
        .attr("viewBox", `0, 0, ${width}, ${height}`)
        .attr("preserveAspectRatio", "xMinYMin meet")
        .classed('svg-content',true)

      svg.selectAll<SVGGElement, AxisFormat>(".axis")
        .data(props.axes)
        .enter()
        .append("g")   
          .each((d,i,nodes)=>{
            d3.select(nodes[i]).call(xAxes, xs[d.name], i)
          })

      svg.append("g")
        .call(yAxis)
        .selectAll(".tick text")
          .classed("plot-text-tick", true)  

      bars = svg.append("g")

      updatePlot(props.barData as Array<DataFormat>)
    })

    watch(()=> props.barData as Array<DataFormat>, updatePlot)

    function updatePlot(bd : Array<DataFormat>){
      bars
        .selectAll("rect")
        .data(bd)
        .join("rect")
          .filter(d=>d.value!=0)
          .attr('title', (d)=>d.value)
          .attr("x", margin.left)
          .attr("y", (d) => y(d.name))
          .attr("height", barwidth)
          .attr("width", (d,i) => xs[d.name](d.value ? d.value : 0) - xs[d.name](xs[d.name].domain()[0]))
          .attr('fill', "#1a9850")
    }

    return { plotRoot, plotuuid }
  }
});
</script>

<style lang="scss">

</style>