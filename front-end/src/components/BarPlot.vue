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

interface DataFormat {
  name:string, 
  value:number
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
    signalRange: {
      type: Array,
      default: ()=>[2.5,4.5] as Array<number>,
    }
  },
  setup(props){
    const store = useStore()

    const activeJob = computed(()=> {
      return store.state.activeJob      
    })

    let width = 1200
    let height = 450

    const plotRoot = ref(null)

    const margin = ({top: 30, right: 80, bottom: 55, left: 60})    

    const plotuuid = ref(uuidv4());

    let x = undefined

    let y = undefined

    const xAxis = g => g
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x).tickFormat((domainValue: any, index: number) => props.barData[index].name).tickSizeOuter(0))
      .call(g => g.append("text")          
          .attr("x", width)
          .attr("y", margin.top)
          .attr("fill", "currentColor")
          .attr("text-anchor", "end")
          .style("font-size", '1.0rem')
          .text(`${props.xlabel} →`))

    const yAxis = g => g
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).ticks(null,"~s"))
      .call(g => g.select(".domain").remove())
      .call(g => g.append("text")
          .attr("dominant-baseline", "hanging")
          .attr("x", -margin.left)
          .attr("y", 5)
          .attr("fill", "currentColor")
          .attr("text-anchor", "start")
          .style("font-size", '1.0rem')
          .text(`↑ ${props.ylabel}`))

    let svg : d3.Selection<SVGSVGElement, unknown, HTMLElement, unknown> = undefined;
    let limitrange : d3.Selection<SVGGElement, any, HTMLElement, unknown> = undefined;
    let limitlinetext : d3.Selection<SVGGElement, any, HTMLElement, unknown> = undefined;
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
        .attr("transform", `translate(${width-200},5)`)
        .call(g => g.append("text")
          .attr("text-anchor", "end")
          .attr("dominant-baseline", "hanging")
          .attr("fill", "currentColor")
          .style("font-size", '1.0rem')
          .text("Click the bar to select the job."))
        .call(g => g.append("g")
          .attr("transform", "translate(5,0)")
          .call(g=> g.append("text")
            .attr("transform", "translate(17,3)")
            .attr("dominant-baseline", "hanging")
            .attr("fill", "currentColor")
            .style("font-size", '1.0rem')
            .text("Selected"))
          .call(g=> g.append("rect")
            .attr("height", 15)
            .attr("width", 15)
            .attr("fill","#d73027")))
        .call(g => g.append("g")
          .attr("transform", "translate(5,17)")
          .call(g=> g.append("text")
            .attr("transform", "translate(17,3)")
            .attr("dominant-baseline", "hanging")
            .attr("fill", "currentColor")
            .style("font-size", '1.0rem')
            .text("Un-selected"))
          .call(g=> g.append("rect")
            .attr("height", 15)
            .attr("width", 15)
            .attr("fill","#1a9850")))        

      limitrange = svg.append("g")
          .style("display", "none")
          .call(g=>g.append('rect')
            .attr("x", margin.left)
            .attr("y", y(props.signalRange[1]))
            .attr("height", y(props.signalRange[0])-y(props.signalRange[1]))
            .attr("width", width-margin.left)
            .attr("fill", '#ccebc5')
            .attr('fill-opacity', 0.5))
          .call(g=>g.append('line')
            .attr("x1", margin.left)
            .attr("x2", width)
            .attr("stroke", "#fbb4ae")
            .attr("stroke-dasharray", "8,8")
            .attr("y1", y(props.signalRange[0]))
            .attr("y2", y(props.signalRange[0])))
          .call(g=>g.append('line')
            .attr("x1", margin.left)
            .attr("x2", width)
            .attr("stroke", "#fbb4ae")
            .attr("stroke-dasharray", "8,8")
            .attr("y1", y(props.signalRange[1]))
            .attr("y2", y(props.signalRange[1])))

      limitlinetext = svg.append('g')
        .attr("transform", `translate(${width - margin.right},${y(props.signalRange[0]+(props.signalRange[1]-props.signalRange[0])/2)})`)
        .call(g=>g.append('text')
          .attr("fill", "currentColor")
          .attr("dominant-baseline", "middle")
          .style("font-size", '1.0rem')
          .attr("x", 0)
          .attr("y", -16)
          .text("In this"))
        .call(g=>g.append('text')
          .attr("fill", "currentColor")
          .attr("dominant-baseline", "middle")
          .style("font-size", '1.0rem')
          .attr("x", 0)
          .attr("y", 0)
          .text("range is"))
        .call(g=>g.append('text')
          .attr("fill", "currentColor")
          .attr("dominant-baseline", "middle")
          .style("font-size", '1.0rem')
          .attr("x", 0)
          .attr("y", 15)
          .text("efficient"))


      bars = svg.append("g")

      updatePlot(props.barData as Array<DataFormat>)
    })

    watch(()=> activeJob.value, ()=>{
      let bd = props.barData as Array<DataFormat>
      if(bd.length != 0){
        bars
          .selectAll<SVGRectElement, DataFormat>("rect")
          .attr('fill', (d: DataFormat,i)=>d.name==activeJob.value?"#d73027":"#1a9850");
      }
    })

    watch(()=> props.barData as Array<DataFormat>, updatePlot)

    function updatePlot(bd : Array<DataFormat>){
      if(bd.length != 0){      
        limitrange
          .style("display", "block")

        svg.selectAll('.axes').remove()

        x.domain(d3.range(bd.length))

        bars
          .selectAll("rect")
          .data(bd)
          .join("rect")
            .attr("x", (d, i) => x(i))
            .attr("y", d => y(d.value ? d.value : 0))
            .attr("height", d => y(0) - y(d.value ? d.value : 0))
            .attr("width", x.bandwidth())
            .attr('fill', (d,i)=>d.name==activeJob.value?"#d73027":"#1a9850")
            .style('cursor', "pointer")
            .on("click", (e,d)=>{
              store.commit("SET_ACTIVE_JOB", d.name)
            });

        svg.append("g")   
          .classed('axes',true)
          .call(xAxis)
          .selectAll(".tick text")  
              .style("text-anchor", "end")
              .attr("dx", "-1em")
              .attr("dy", "-0.2em")
              .attr("transform", "rotate(-65)")
              .style("font-size", '0.6rem');


        svg.append("g")
          .classed('axes',true)
          .call(yAxis)
          .selectAll(".tick text")
            .style("font-size", '1.0rem');
      }
      else{
        limitrange
          .style("display", "none")
      }
    }

    return { plotRoot, plotuuid }
  }
});
</script>

<style lang="scss">
  .svg-content {
  }
</style>