<template>
    <div class="d-flex justify-content-center align-items-center flex-column w-100 h-100">
      <div ref="plotRoot" class="d-flex justify-content-center align-items-center flex-column w-100 h-100">
        <svg :id="`svg-content-${plotuuid}`"></svg>
      </div>
    </div>
</template>

<script setup lang="ts">
  import { withDefaults, defineProps, defineEmits, onMounted, watch, ref } from 'vue';
  import { useStore } from 'vuex'
  import * as d3 from "d3";
  import { timeFormat } from "d3";
  import pkg from 'uuid';
const {v4} = pkg;
  import legend from "../utils/d3-legend"

  interface EntryFormat {
    node: string,
    metric: string,
    value: number,
    timeStamp: number,
  }

  interface DataFormat {
    entries: Array<Array<Array<EntryFormat>>>,
    nodeRange: Array<string|number>,
    loopRange: Array<string|number>,
    metricRange: Array<string>
  }

  interface LegendFormat {
    name:string, 
    range:number[],
    units:string
  }

  interface Props {
    heatData?: DataFormat,
    legends?: Array<LegendFormat>
  }

  const props = withDefaults(defineProps<Props>(),{
      heatData: undefined,
      legends: ()=>new Array<LegendFormat>()
  });
  
  const emit = defineEmits<{
    (e: 'onHover', value: any): void,
    (e: 'onMove', event: Event): void,
  }>()

  const store = useStore()

  let width = 450
  let height = 450

  const plotRoot = ref(null)

  const margin = ({top: 55, right: 30, bottom: 40, left: 30})    

  const plotuuid = ref(v4());

  let plotSpacing = 20
  let barWidth = (width - margin.right - margin.left)/((props.legends as Array<LegendFormat>).length+1) - plotSpacing

  let x = undefined

  let y = undefined

  const colorMaps = (props.legends as Array<LegendFormat>).reduce((colorMaps, legend)=>{
    colorMaps[legend.name] = d3.scaleSequential(legend.range, d3.interpolatePlasma)
    return colorMaps
  },{})

  let svg : d3.Selection<SVGSVGElement, unknown, HTMLElement, unknown> = undefined;
  let dataBars : d3.Selection<SVGGElement, any, d3.BaseType, unknown> = undefined;

  onMounted(() => {
    width = plotRoot.value.offsetWidth
    height = plotRoot.value.offsetHeight

    barWidth = (width - margin.right - margin.left)/((props.legends as Array<LegendFormat>).length) - plotSpacing

    x = d3.scaleBand<string>()
      .domain(["0","1"])
      .range([0, barWidth])

    y = d3.scaleLinear<number>()
      .domain([0, 1])
      .range([height-margin.bottom, margin.top])
          

    svg = d3.select<SVGSVGElement, unknown>(`#svg-content-${plotuuid.value}`)
      .attr("viewBox", `0, 0, ${width}, ${height}`)
      .attr("preserveAspectRatio", "xMinYMin meet")
      .classed('svg-content',true)

    dataBars = svg.append("g")
      .attr("transform", `translate(${margin.left},0)`)

    if(props.heatData.entries.length != 0){
      updatePlot(props.heatData)
    }
  })

  watch(()=> props.heatData as DataFormat, updatePlot)

  function updatePlot(ht : DataFormat){
    x.domain(ht.nodeRange)
    y.domain([ht.loopRange[0],ht.loopRange[ht.loopRange.length-1]])

    let dataPointWidth = barWidth/ht.nodeRange.length
    //let dataPointHeight = (height - margin.top - margin.bottom)/ht.loopRange.length

    let metricBars = dataBars
      .selectAll('.metricBar')
      .data(ht.entries)
      .join('g')
        .classed('metricBar', true)
        .attr("transform", (d)=>{
          let metricIndex = ht.metricRange.indexOf(d[0][0].metric)
          let xOffset = metricIndex*(barWidth+plotSpacing)
          return `translate(${xOffset},0)`
        })

    metricBars.selectAll('.metricLabel').remove()
    metricBars.selectAll('.xLabel').remove()
    metricBars.selectAll('.yLabel').remove()
    metricBars.selectAll('.metricLegend').remove()

    metricBars.call((g)=>g.append('text')
                          .classed('metricLabel', true)
                          .attr("text-anchor", "middle")
                          .style("user-select", "none")
                          .style('font-weight', 'bold')
                          .attr('transform', `translate(${barWidth/2},${margin.top-25})`)
                          .text((d:any)=>{
                            return d[0][0].metric
                          })
                          .attr('title', (d:any)=>d[0][0].metric))

    metricBars.call((g)=>g.append("text")
                          .classed('xLabel', true)
                          .attr('transform', `translate(0,${margin.top-6})`)
                          .attr("text-anchor", "start")
                          .style("font-size", "12px")
                          .text(`Nodes →`))

    metricBars.call((g)=>g.append("g")
                          .classed('yLabel', true)
                          .attr('transform', `translate(${barWidth+8},${height-margin.bottom-60})`)
                          .call((g)=>g.append('text')
                            .attr("text-anchor", "middle")
                            .style("font-size", "12px")
                            .text(`↑`))
                          .call((g)=>g.append('text')
                            .attr("text-anchor", "start")
                            .attr("dominant-baseline", "middle")
                            .style("font-size", "12px")
                            .attr('transform', `rotate(90) translate(10,0) `)
                            .text(`Iterations`))
                          )

    metricBars.each(function(this:any, d){
      d3.select(this)
        .append('g')
        .classed('metricLegend', true)
        .attr('transform', `translate(0,${height-margin.bottom-16})`)
        .call(legend,{color: colorMaps[d[0][0].metric], width:barWidth})
    })

    let columns = metricBars
      .selectAll('.heatmapColumn')
      .data((d)=>d)
      .join('g')
        .classed('heatmapColumn', true)
        .attr("transform", (d:any) => `translate(${x(d[0].node)},0)`)

    columns
      .selectAll<SVGRectElement, EntryFormat[][]>('rect')
      .data((d)=>d)
      .join('rect')
        .filter(d=>d.value!=undefined)
        .attr("transform", function(this : SVGRectElement,d,i){
          let parent = d3.select<d3.BaseType, EntryFormat[]>(this.parentElement)
          let nextY = i+1 == parent.datum().length ? margin.top : y(parent.datum()[i+1].timeStamp)
          return `translate(0,${nextY})`
        })
        .attr("height", function(this : SVGRectElement,d,i){
          let parent = d3.select<d3.BaseType, EntryFormat[]>(this.parentElement)
          let nextY = i+1 == parent.datum().length ? margin.top : y(parent.datum()[i+1].timeStamp)
          let height = y(d.timeStamp) - nextY
          return height
        })
        .attr("width", dataPointWidth)
        .attr("shape-rendering","crispEdges")
        .attr('fill', (d)=>{
          return d.value != undefined ? colorMaps[d.metric](d.value) : 'lightgrey'
        })
        .on("mouseover", (e,d)=>{
          if(d.value != undefined){
            emit('onHover', {'metric': {'text': d.metric, 'indent': false},
                            'node':  {'text': d.node, 'indent': false},
                            'time':  {'text': timeFormat("%Y-%m-%d %H:%M:%S")(new Date(Number(d.timeStamp)*1000)), 'indent': false},
                            'value':  {'text': d.value, 'indent': false},
                          })
          }
        })
        .on("mousemove", (e,d)=>{
          if(d.value != undefined){
            emit("onMove", e)
          }
        })
        .on("mouseout", (e,d)=>{
          if(d.value != undefined){
            emit('onHover', undefined)
          }
        });
  }
</script>
<style lang="scss">

</style>