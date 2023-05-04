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
  metaData: any
}

export default defineComponent({
  name: 'BarPlot',
  props: {
    barData: {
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
      return store.state.activeApplication      
    })

    const hoverApplication = computed(()=> {
      return store.state.hoverApplication      
    })

    let width = 1200
    let height = 450

    const plotRoot = ref(null)

    const margin = ({top: 30, right: 100, bottom: 30, left: 60})    

    const plotuuid = ref(uuidv4());

    let x = undefined

    let y = undefined

    const xAxis = g => g
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x).tickFormat((domainValue: any, index: number) => props.barData[index].name).tickSizeOuter(0))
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
    let bars : d3.Selection<SVGGElement, any, HTMLElement, unknown> = undefined;

    onMounted(() => {
      width = plotRoot.value.offsetWidth
      height = plotRoot.value.offsetHeight - 10 // Remove small margin

      x = d3.scaleBand<number>()
              .range([margin.left, width - margin.right])
              .padding(0.1)

      y = d3.scaleLinear()
            .domain([0, 6]).nice()
            .range([height - margin.bottom, margin.top])

      svg = d3.select<SVGSVGElement, unknown>(`#svg-content-${plotuuid.value}`)
        .attr("viewBox", `0, 0, ${width}, ${height}`)
        .attr("preserveAspectRatio", "xMinYMin meet")
        .classed('svg-content',true);

      svg.append("g")
        .attr("transform", `translate(${width-100},5)`)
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
            .text("Un-selected"))
          .call(g=> g.append("rect")
            .attr("height", 15)
            .attr("width", 15)
            .attr("fill",colors.owned)))
        .call(g => g.append("g")
          .attr("transform", "translate(5,34)")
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

    watch(()=> activeApplication.value, ()=>{
      let bd = props.barData as Array<DataFormat>
      if(bd.length != 0 && activeApplication.value?.owned){
        bars
          .selectAll<SVGRectElement, DataFormat>("rect")
          .attr('fill', (d: DataFormat,i)=>d.name==activeApplication.value?.job_id?colors.active:colors.owned);

        svg.selectAll('.xaxis .tick')
          .classed('font-weight-bold text-danger plot-text-tick', (d,i)=>props.barData[i].name==activeApplication.value?.job_id);          

      }
    })

    watch(()=> hoverApplication.value, ()=>{
      let bd = props.barData as Array<DataFormat>
      if(bd.length != 0 && activeApplication.value?.owned){
        bars
          .selectAll<SVGRectElement, DataFormat>("rect")
          .attr('fill', (d: DataFormat,i)=>d.name==activeApplication.value?.job_id ? colors.active : d.name==hoverApplication.value?.job_id ? colors.highlighted : colors.owned);

        svg.selectAll('.xaxis .tick')
          .classed('font-weight-bold text-warning plot-text-tick', (d,i)=>props.barData[i].name==hoverApplication.value?.job_id);          

      }
    })

    watch(()=> props.barData as Array<DataFormat>, updatePlot)

    function updatePlot(bd : Array<DataFormat>){

      svg.selectAll('.axes').remove()

      x.domain(d3.range(bd.length))
      y.domain([0,d3.max(bd.map(d=>d.value))]).nice()

      bars
        .selectAll("rect")
        .data(bd)
        .join("rect")
          .filter(d=>d.value!=0)
          .attr("x", (d, i) => x(i))
          .attr("y", d => y(d.value ? d.value : 0))
          .attr("height", d => y(0) - y(d.value ? d.value : 0))
          .attr("width", x.bandwidth())
          .attr('fill', (d,i)=>d.name==activeApplication.value?.job_id?colors.active:colors.owned)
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

</style>