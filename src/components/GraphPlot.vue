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
import { v4 as uuidv4 } from 'uuid';
import colors from '@/utils/colors'

interface DataFormat {
  name:string, 
  value:number,
  time:Date,
  metaData: any
}

export default defineComponent({
  name: 'GraphPlot',
  props: {
    graphData: {
        type: Array,
        default: ()=>[] as Array<DataFormat>,
    },
    ylabel: {
      type: String,
      default: "Value"
    },
    xlabel: {
      type: String,
      default: "Value"
    },
  },
  setup(props){
    const store = useStore()

    const activeApplication = computed(()=> {
      return store.state.ear.activeApplication      
    })

    const hoverApplication = computed(()=> {
      return store.state.ear.hoverApplication      
    })

    let width = 1200
    let height = 450

    let pointSize = 3

    const plotRoot = ref(null)

    const margin = ({top: 30, right: 100, bottom: 30, left: 60})    

    const plotuuid = ref(uuidv4());

    let x = undefined

    let y = undefined

    const xAxis = g => g
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x).tickSizeOuter(0))
      .call(g => g.append("text")  
          .classed("plot-text-label", true)        
          .attr("x", width)
          .attr("y", margin.top)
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
    let points : d3.Selection<SVGGElement, any, HTMLElement, unknown> = undefined;
    let paths : d3.Selection<SVGGElement, any, HTMLElement, unknown> = undefined;

    onMounted(() => {
      width = plotRoot.value.offsetWidth
      height = plotRoot.value.offsetHeight - 10 // Remove small margin

      x = d3.scaleUtc()
              .range([margin.left, width - margin.right])

      y = d3.scaleLinear()
            .domain([0, 6]).nice()
            .range([height - margin.bottom, margin.top])

      svg = d3.select<SVGSVGElement, unknown>(`#svg-content-${plotuuid.value}`)
        .attr("viewBox", `0, 0, ${width}, ${height}`)
        .attr("preserveAspectRatio", "xMinYMin meet")
        .classed('svg-content',true);

      svg.append("g")
        .attr("transform", `translate(${width-150},5)`)
        .classed("plot-text-legend", true)
        .call(g => g.append("g")
          .attr("transform", "translate(5,0)")
          .call(g=> g.append("text")
            .attr("transform", "translate(17,-4)")
            .attr("dominant-baseline", "hanging")
            .attr("fill", "currentColor")
            .text("Selected"))
          .call(g=> g.append("circle")
            .attr("stroke-width", 1)
            .attr("fill", colors.active)
            .attr("fill-opacity", 0.1)
            .attr("r", pointSize)
            .attr("stroke",colors.active)))
        .call(g => g.append("g")
          .attr("transform", "translate(5,17)")
          .call(g=> g.append("text")
            .attr("transform", "translate(17,-4)")
            .attr("dominant-baseline", "hanging")
            .attr("fill", "currentColor")
            .text("Queried jobs"))
          .call(g=> g.append("circle")
            .attr("stroke-width", 1)
            .attr("fill", colors.other)
            .attr("fill-opacity", 0.1)
            .attr("r", pointSize)
            .attr("stroke",colors.other)))
        .call(g => g.append("g")
          .attr("transform", "translate(5,34)")
          .call(g=> g.append("text")
            .attr("transform", "translate(17,-4)")
            .attr("dominant-baseline", "hanging")
            .attr("fill", "currentColor")
            .text("Highlighted"))
          .call(g=> g.append("circle")
            .attr("stroke-width", 1)
            .attr("fill", colors.highlighted)
            .attr("fill-opacity", 0.1)
            .attr("r", pointSize)
            .attr("stroke",colors.highlighted)))
        .call(g => g.append("g")
          .attr("transform", "translate(5,52)")
          .call(g=> g.append("text")
            .attr("transform", "translate(17,-4)")
            .attr("dominant-baseline", "hanging")
            .attr("fill", "currentColor")
            .text("Possible erroneous value"))
          .call(g=> g.append("circle")
            .attr("stroke-width", 1)
            .attr("fill", colors.erroneous)
            .attr("fill-opacity", 0.1)
            .attr("r", pointSize)
            .attr("stroke",colors.erroneous)))

      points = svg.append("g")

      paths = svg.append('g')

      updatePlot(props.graphData as Array<DataFormat>)
    })

    watch(()=> activeApplication.value, colorPoints)

    watch(()=> hoverApplication.value, colorPoints)

    function colorPoints(){
      let gd = props.graphData as Array<DataFormat>
      if(gd.length != 0){
        points
          .selectAll<SVGCircleElement, DataFormat>("circle")
          .classed("focus",(d: DataFormat)=>d.name==activeApplication.value?.job_id || d.name==hoverApplication.value?.job_id)
          .attr('stroke', (d: DataFormat,i)=>d.name==activeApplication.value?.job_id ?
                                             colors.active : d.name==hoverApplication.value?.job_id ? 
                                             colors.highlighted : colors.other)
          .attr('fill', (d: DataFormat,i)=>d.name==activeApplication.value?.job_id ?
                                             colors.active : d.name==hoverApplication.value?.job_id ? 
                                             colors.highlighted : colors.other)
          .attr("stroke-width", (d: DataFormat,i)=>d.name==hoverApplication.value?.job_id || d.name==activeApplication.value?.job_id?3:1.5);

        points
          .selectAll<SVGCircleElement, DataFormat>("circle")
          .filter((d:DataFormat)=>d.name==activeApplication.value?.job_id)
          .raise()

        points
          .selectAll<SVGCircleElement, DataFormat>("circle")
          .filter((d:DataFormat)=>d.name==hoverApplication.value?.job_id)
          .raise()
      }
    }

    watch(()=> props.graphData as Array<DataFormat>, updatePlot)

    function updatePlot(gd : Array<DataFormat>){

      gd = gd.sort((a:any,b:any)=>{
        return a.time - b.time;
      })
      svg.selectAll('.axes').remove()

      let currenDate = new Date('October 25, 2023 00:00:00')
      let pastDate = new Date('October 23, 2023 12:00:00')
      //pastDate.setMonth(pastDate.getMonth() - 1); 

      //x.domain(d3.extent(gd, d=>d.time))
      x.domain([pastDate,currenDate]) 
      y.domain([0,2]).nice()
      //y.domain(d3.extent(gd.map(d=>d.value))).nice()

      let line = d3.line()
            //.curve(d3.curveBumpX)
            .x(function(d:any) { return x(d.time) })
            .y(function(d:any) { return y(d.value) })

      paths
        .selectAll("path")
        .data([gd])
        .join('path')
          .attr("fill", "none")
          .attr("stroke", "lightgrey")
          .attr("stroke-width", 1.5)
          .attr("d", (d:any) => line(d))
      
      points
        .selectAll("circle")
        .data(gd)
        .join("circle")
          .filter(d=>d.value!=0)
          .attr("cx", (d, i) => x(d.time))
          .attr("cy", d => y(d.value ? d.value : 0))
          .attr("stroke-width", 1)
          .attr("stroke", (d,i)=>d.name==activeApplication.value?.job_id?colors.active:colors.other)
          .attr("r", pointSize)
          .attr('fill', (d,i)=>d.name==activeApplication.value?.job_id?colors.active:colors.other)
          .attr("fill-opacity", 0.1)
          .style('cursor', "pointer")
          .on("click", (e,d)=>{store.commit("ear/SET_ACTIVE_APPLICATION", d.metaData)})
          .on("mouseover", (e,d)=>{
            store.commit("ear/SET_TOOLTIP_POS", [e.pageX, e.pageY])
            store.commit("ear/SET_HOVER_APPLICATION", d.metaData)
          })
          .on("mousemove", (e)=>{
            store.commit("ear/SET_TOOLTIP_POS", [e.pageX, e.pageY])
          })
          .on("mouseout", ()=>{
            store.commit("ear/SET_TOOLTIP_POS", [Number.MAX_VALUE, Number.MAX_VALUE])
            store.commit("ear/SET_HOVER_APPLICATION", undefined)
          });

      svg.append("g")   
        .classed('axes xaxis',true)
        .call(xAxis)
        .selectAll(".tick text")
            .classed("plot-text-tick", true)  
            .style("text-anchor", "end")
            .attr("dx", "-1em")
            .attr("dy", "-0.2em")
            .attr("transform", "rotate(-65)")

      svg.append("g")
        .classed('axes',true)
        .call(yAxis)
        .selectAll(".tick text")
          .classed("plot-text-tick", true)  
    }

    return { plotRoot, plotuuid }
  }
});
</script>

<style lang="scss">

.focus {
    fill-opacity: 0.1;
    animation-name: focus-animation;
    animation-duration: 1s;
    animation-iteration-count: infinite;
    animation-direction: alternate;
    animation-timing-function: ease-in-out
  }

  @keyframes focus-animation {
    from {
      fill-opacity: 1.0;
    }
    to {
      fill-opacity: 0.1;
    }
  }

</style>