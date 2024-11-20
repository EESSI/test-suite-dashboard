<template>
    <div class="d-flex justify-content-center align-items-center flex-column w-100 h-100">
      <div ref="plotRoot" class="d-flex justify-content-center align-items-center flex-column w-100 h-100">
        <svg :id="`svg-content-${plotuuid}`"></svg>
      </div>
    </div>
  </template>
  
  <script lang="ts">
  import { defineComponent, onMounted, watch, computed, toRefs, ref, PropType } from 'vue';
  import { useStore } from 'vuex'
  import * as d3 from "d3";
  import { v4 as uuidv4 } from 'uuid';
  import colors from '@/utils/colors'

  interface DataFormat {
    [name: string]: {
      [node:string]: Array<number>}
  }
  
  interface LegendFormat {
    name:string, 
    range:number[],
    units:string
  }
  
  export default defineComponent({
    name: 'HeatMapPlot',
    props: {
      heatData: {
          type: Object as PropType<DataFormat>,
          default: ()=>{return {}},
      },
      legends: {
        type: Array as PropType<LegendFormat[]>,
        default: ()=>[] as Array<LegendFormat>,
      },
    },
    setup(props){
      const store = useStore()
  
      let width = 450
      let height = 450
  
      const plotRoot = ref(null)
  
      const margin = ({top: 0, right: 30, bottom: 0, left: 90})    
  
      const plotuuid = ref(uuidv4());
  
      let barWidth = 20
      let plotSpacing = 10

      let x = undefined
  
      let y = undefined
  
      const xAxis = (g) => g
        .attr("transform", (d,i)=>{
          return `translate(${i*(barWidth+plotSpacing)},0)`
        })
        .call(d3.axisBottom(x).ticks(5,"~s"))
        .call(g => g.append("text")
            .classed("plot-text-label", true)         
            .attr("dominant-baseline", "hanging")
            .attr("x", barWidth/2)
            .attr("y", 0)
            .attr("fill", "currentColor")
            .attr("text-anchor", "end")
            .text(`nodes →`))
  
      const yAxis = (g) => g
        .attr("transform", (d,i)=>{
          return `translate(${i*(barWidth+plotSpacing)},0)`
        })
        .call(d3.axisLeft(y).ticks(5,"~s"))
        .call(g => g.append("text")
            // .filter((d,i)=>i == props.heatData.length - 1)
            .classed("plot-text-label", true)         
            .attr("dominant-baseline", "hanging")
            .attr("x", width-margin.right)
            .attr("y", barWidth)
            .attr("fill", "currentColor")
            .attr("text-anchor", "end")
            .text(`↑ iterations`))
  
      let svg : d3.Selection<SVGSVGElement, unknown, HTMLElement, unknown> = undefined;
      let dataBars : d3.Selection<SVGGElement, any, d3.BaseType, unknown> = undefined;
  
      onMounted(() => {
        width = plotRoot.value.offsetWidth
        height = plotRoot.value.offsetHeight

        x = d3.scaleBand<number>()
          .range([0, barWidth])
          .padding(0.01)
  
        y = d3.scaleLinear()
              .range([margin.bottom, height-margin.top])
              .domain([0, 100]).nice()
  
        svg = d3.select<SVGSVGElement, unknown>(`#svg-content-${plotuuid.value}`)
          .attr("viewBox", `0, 0, ${width}, ${height}`)
          .attr("preserveAspectRatio", "xMinYMin meet")
          .classed('svg-content',true)
  
        svg.selectAll<SVGGElement, string>(".xaxis")
          .data(Object.keys(props.heatData))
          .join("g")
            .classed('xaxis', true)
            .call(xAxis)
  
        svg.selectAll<SVGGElement, string>(".yaxis")
            .data(Object.keys(props.heatData))
            .join('g')
                .classed('yaxis', true)
                .call(yAxis)
  
        dataBars = svg.append("g")
      })
  
      watch(()=> props.heatData as DataFormat, updatePlot)
  
      function updatePlot(bd : DataFormat){
        let nrOfNodes = Object.values(Object.values(bd)[0]).length
        let nrOfIterations = Object.values(Object.values(bd)[0])[0].length

        x.domain(d3.range(nrOfNodes))
        y.domain(d3.range(nrOfIterations)).nice()

        let dataPointWidth = barWidth/nrOfNodes
        let dataPointHeight = (height - margin.top - margin.bottom)/nrOfIterations

        dataBars
          .selectAll(".subPlots")
          .data(Object.keys(bd))
          .join("g")
            .classed('subPlots', true)
            .attr('id', (d:string)=>d)
            .attr("transform", (d,i)=>{
              return `translate(${i*(barWidth+plotSpacing)},0)`
            })
            .data((d:string, i:number)=>{
              let name = Object.keys(bd)[i]
              return Object.keys(bd[name]).map((key)=>{
                return{'name':name,'node':key}
              })
            })
            .join('g')
              .classed('column', true)
              .attr("transform", (d)=>{
                return `translate(${x(d)},0)`
              })
              .data((d:{'name':string,'node':string})=>bd[d.name][d.node])
              .join('rect')
                  .attr("x", (d:number,i) => y(i))
                  .attr("height", dataPointHeight)
                  .attr("width", dataPointWidth)
                  .attr('fill', "#1a9850")
      }
  
      return { plotRoot, plotuuid }
    }
  });
  </script>
  
  <style lang="scss">
  
  </style>