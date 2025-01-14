<template>
    <div class="d-flex justify-content-center align-items-center flex-column w-100 h-100">
      <div ref="plotRoot" class="d-flex justify-content-center align-items-center flex-column w-100 h-100">
        <svg :id="`svg-content-${plotuuid}`"></svg>
      </div>
    </div>
  </template>
  
  <script setup lang="ts">
  import { withDefaults, defineProps, defineEmits, onMounted, watch, computed, toRefs, ref, PropType } from 'vue';
  import { useStore } from 'vuex'
  import * as d3 from "d3";
  import { v4 as uuidv4 } from 'uuid';
  import colors from '@/utils/colors'

  interface EntryFormat {
    x: string,
    y: number,
    metricType: string,
    value: number,
  }
  
  interface LegendFormat {
    name:string, 
    range:number[],
    units:string
  }

  interface Props {
    heatData?: Array<EntryFormat>,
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

  const margin = ({top: 0, right: 30, bottom: 0, left: 90})    

  const plotuuid = ref(uuidv4());

  let barWidth = (width - margin.right - margin.left)/(props.legends as Array<LegendFormat>).length
  let plotSpacing = 10

  let x = undefined

  let y = undefined

  const colorMaps = (props.legends as Array<LegendFormat>).reduce((colorMaps, legend)=>{
    colorMaps[legend.name] = d3.scaleSequential(legend.range, d3.interpolateRdYlGn)
    return colorMaps
  },{})

  let svg : d3.Selection<SVGSVGElement, unknown, HTMLElement, unknown> = undefined;
  let dataBars : d3.Selection<SVGGElement, any, d3.BaseType, unknown> = undefined;

  onMounted(() => {
    width = plotRoot.value.offsetWidth
    height = plotRoot.value.offsetHeight

    barWidth = (width - margin.right - margin.left)/(props.legends as Array<LegendFormat>).length

    x = d3.scaleBand<string>()
      .domain(["0","1"])
      .range([0, barWidth])

    y = d3.scaleBand<number>()
      .domain([0, 1])
      .range([margin.bottom, height-margin.top])
          

    svg = d3.select<SVGSVGElement, unknown>(`#svg-content-${plotuuid.value}`)
      .attr("viewBox", `0, 0, ${width}, ${height}`)
      .attr("preserveAspectRatio", "xMinYMin meet")
      .classed('svg-content',true)

    dataBars = svg.append("g")
  })

  watch(()=> props.heatData as EntryFormat[], updatePlot)

  function updatePlot(ht : EntryFormat[]){
    
    let loopRange = new Set()
    let nodeRange = new Set()
    let metricRange = new Set()
    ht.forEach((loop)=>{
      nodeRange.add(loop.x)
      loopRange.add(loop.y)
      metricRange.add(loop.metricType)
    })

    let metrics = Array.from(metricRange)

    x.domain(Array.from(nodeRange))
    y.domain(Array.from(loopRange))

    let dataPointWidth = barWidth/nodeRange.size
    let dataPointHeight = (height - margin.top - margin.bottom)/loopRange.size

    dataBars
      .selectAll('rect')
      .data(ht)
      .join('rect')
        .attr("transform", (d)=>{
          let metricIndex = metrics.indexOf(d.metricType)
          let xOffset = metricIndex*(barWidth+plotSpacing)
          return `translate(${x(d.x)+xOffset},${y(d.y)})`
        })
        .attr("height", dataPointHeight)
        .attr("width", dataPointWidth)
        .attr('fill', (d)=>{
          return colorMaps[d.metricType](d.value)
        })
        .on("mouseover", (e,d)=>{
          emit('onHover', {'metric': {'text': d.metricType, 'indent': false},
                            'node':  {'text': d.x, 'indent': false},
                            'loop':  {'text': d.y, 'indent': false},
                            'value':  {'text': d.value, 'indent': false},
                          })
        })
        .on("mousemove", (e)=>{
          emit("onMove", e)
        })
        .on("mouseout", (e)=>{
          emit('onHover', undefined)
        });
  }
  </script>
  
  <style lang="scss">
  
  </style>