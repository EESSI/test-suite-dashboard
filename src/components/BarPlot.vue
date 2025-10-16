<template>
  <div class="d-flex justify-content-center align-items-center flex-column w-100 h-100">
    <div ref="plotRoot" class="d-flex justify-content-center align-items-center flex-column w-100 h-100">
      <svg :id="`svg-content-${plotuuid}`"></svg>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits, onMounted, watch, computed, withDefaults, ref } from 'vue';
import * as d3 from "d3";
import pkg from 'uuid';
const {v4} = pkg;
import colors from '@/utils/colors'
import { timeFormat } from "d3";

interface DataFormat {
  name:string, 
  value:number,
  type:string,
  label: number | string | Date
}

interface Props {
  barData?: Array<DataFormat>,
  ylabel?: string,
  xlabel?: string,
  activeValue?: any,
  hoverValue?: any,
}

const props = withDefaults(defineProps<Props>(),{
    barData: ()=>new Array<DataFormat>(),
    ylabel: "Value",
    xlabel: "Value",
    activeValue: undefined,
    hoverValue: undefined
});

const emit = defineEmits<{
  (e: 'onActive', value: string | number): void
  (e: 'onHover', value: string | number): void,
  (e: 'onMove', event: Event): void,
}>()

let width = 1200
let height = 450

const plotRoot = ref(null)

const margin = ({top: 30, right: 100, bottom: 90, left: 80})    

const plotuuid = ref(v4());

let x = undefined

let y = undefined

const xAxis = g => g
  .attr("transform", `translate(0,${height - margin.bottom})`)
  .call(d3.axisBottom(x).tickFormat((_, index: number) => {
    let label = props.barData[index].label
    return x.step < 9 ? '' : label instanceof Date ? timeFormat("%Y-%m-%d %H:%M:%S")(label) : String(label);
  }).tickSizeOuter(0))
  .call(g => g.append("text")  
      .classed("plot-text-label", true)        
      .attr("x", (margin.left+width)-margin.right)
      .attr("y", 0)
      .attr("fill", "currentColor")
      .attr("text-anchor", "end")
      .text(`${props.xlabel} →`))

const yAxis = g => g
  .attr("transform", `translate(${margin.left},0)`)
  .call(d3.axisLeft(y).ticks(5,"~s"))
  .call(g => g.select(".domain").remove())
  .call(g => g.append("text")
      .classed("plot-text-label", true)         
      .attr("dominant-baseline", "hanging")
      .attr("x", -margin.left)
      .attr("y", 5)
      .attr("fill", "currentColor")
      .attr("text-anchor", "start")
      .text(`↑ ${props.ylabel}`))

let svg : d3.Selection<SVGSVGElement, unknown, HTMLElement, unknown> = undefined;
let bars : d3.Selection<SVGGElement, any, HTMLElement, unknown> = undefined;

onMounted(() => {
  width = plotRoot.value.offsetWidth
  height = plotRoot.value.offsetHeight - 10 // Remove small margin

  x = d3.scaleBand<number>()
          .range([margin.left, width - margin.right])
          .padding(0.01)

  y = d3.scaleLinear()
        .domain([0, 6]).nice()
        .range([height - margin.bottom, margin.top])

  svg = d3.select<SVGSVGElement, unknown>(`#svg-content-${plotuuid.value}`)
    .attr("viewBox", `0, 0, ${width}, ${height}`)
    .attr("preserveAspectRatio", "xMinYMin meet")
    .classed('svg-content',true);

  svg.append("g")
    .attr("transform", `translate(${width-80},5)`)
    .classed("plot-text-legend", true)
    .call(g => g.append("text")
      .attr("text-anchor", "end")
      .attr("dominant-baseline", "hanging")
      .attr("fill", "currentColor")
      .text("Click the bar to select the application."))
    .call(g => g.append("g")
      .attr("transform", "translate(5,0)")
      .call(g=> g.append("text")
        .attr("transform", "translate(17,3)")
        .attr("dominant-baseline", "hanging")
        .attr("fill", "currentColor")
        .text("Selected"))
      .call(g=> g.append("rect")
        .attr("height", 15)
        .attr("width", 15)
        .attr("fill",colors.active)))
    .call(g => g.append("g")
      .attr("transform", "translate(5,17)")
      .call(g=> g.append("text")
        .attr("transform", "translate(17,3)")
        .attr("dominant-baseline", "hanging")
        .attr("fill", "currentColor")
        .text("CPU"))
      .call(g=> g.append("rect")
        .attr("height", 15)
        .attr("width", 15)
        .attr("fill",colors.CPU)))
    .call(g => g.append("g")
      .attr("transform", "translate(5,34)")
      .call(g=> g.append("text")
        .attr("transform", "translate(17,3)")
        .attr("dominant-baseline", "hanging")
        .attr("fill", "currentColor")
        .text("GPU"))
      .call(g=> g.append("rect")
        .attr("height", 15)
        .attr("width", 15)
        .attr("fill",colors.GPU)))
    .call(g => g.append("g")
      .attr("transform", "translate(5,51)")
      .call(g=> g.append("text")
        .attr("transform", "translate(17,3)")
        .attr("dominant-baseline", "hanging")
        .attr("fill", "currentColor")
        .text("Highlighted"))
      .call(g=> g.append("rect")
        .attr("height", 15)
        .attr("width", 15)
        .attr("fill",colors.highlighted)))           

  bars = svg.append("g")

  updatePlot(props.barData as Array<DataFormat>)
})

watch(()=> props.activeValue, (activeValue)=>{
  let bd = props.barData as Array<DataFormat>
  if(bd.length != 0){
    bars
      .selectAll<SVGRectElement, DataFormat>("rect")
      .attr('fill', (d: DataFormat,i)=>selectColor(d,props.activeValue,props.hoverValue));

    svg.selectAll('.xaxis .tick')
      .style('color', (d,i)=>selectColor(props.barData[i],props.activeValue,props.hoverValue))
      .classed('font-weight-bold plot-text-tick', (d,i)=>props.barData[i].name==activeValue);

  }
})

watch(()=> props.hoverValue, (hoverValue)=>{
  let bd = props.barData as Array<DataFormat>
  if(bd.length != 0){
    bars
      .selectAll<SVGRectElement, DataFormat>("rect")
      .attr('fill', (d: DataFormat,i)=>selectColor(d,props.activeValue,props.hoverValue));

    svg.selectAll('.xaxis .tick')
      .style('color', (d,i)=>selectColor(props.barData[i],props.activeValue,props.hoverValue))
      .classed('font-weight-bold plot-text-tick', (d,i)=>props.barData[i].name==hoverValue || props.barData[i].name==props.activeValue);          

  }
})

watch(()=> props.barData as Array<DataFormat>, updatePlot)

function selectColor(d, active, highlighted){
  if(active==d.name){
    return colors.active
  }
  if(highlighted==d.name){
    return colors.highlighted
  }
  if('tcn'==d.type){
    return colors.CPU
  }
  else{
    return colors.GPU
  }
}

function updatePlot(bd : Array<DataFormat>){

  svg.selectAll('.axes').remove()

  x.domain(d3.range(bd.length))
  y.domain([0,Math.min(d3.max(bd.map(d=>d.value)), 4)]).nice()

  bars
    .selectAll("rect")
    .data(bd)
    .join("rect")
      .filter(d=>d.value!=0)
      .attr("x", (d, i) => x(i))
      .attr("y", d => y(d.value ? d.value : 0))
      .attr("height", d => y(0) - y(d.value ? d.value : 0))
      .attr("width", x.bandwidth())
      .attr('fill', (d,i)=>selectColor(d,props.activeValue,props.hoverValue))
      .style('cursor', "pointer")
      .on("click", (e,d)=>{emit('onActive',d.name)})
      .on("mouseover", (e,d)=>{
        emit('onHover', d.name)
      })
      .on("mousemove", (e)=>{
        emit("onMove", e)
      })
      .on("mouseout", (e)=>{
        emit('onHover', undefined)
      });

  svg.append("g")   
    .classed('axes xaxis',true)
    .call(xAxis)
    .selectAll(".tick text")
        .classed("plot-text-tick", true)  
        .on("click",(e,d:any)=>{
          emit('onActive', props.barData[d].name)
        })
        .style("text-anchor", "end")
        .style('cursor', "pointer")
        .attr("dx", "-1em")
        .attr("dy", "-0.2em")
        .attr("transform", "rotate(-45)")

  svg.append("g")
    .classed('axes',true)
    .call(yAxis)
    .selectAll(".tick text")
      .classed("plot-text-tick", true)  
}
</script>

<style lang="scss">

</style>