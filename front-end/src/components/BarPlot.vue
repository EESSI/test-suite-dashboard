<template>
  <div class="d-flex justify-content-center align-items-center flex-column w-100 h-100">
    <div ref="plotRoot" class="d-flex justify-content-center align-items-center flex-column w-100 h-100">
      <svg :id="`svg-content-${plotuuid}`"></svg>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, onMounted, watch, toRefs, ref } from 'vue';
import * as d3 from "d3";
import { v4 as uuidv4 } from 'uuid';

interface dataFormat {
  name:string, 
  value:number
}

export default defineComponent({
  name: 'BarPlot',
  props: {
    barData: {
        type: Array,
        default: ()=>[] as Array<dataFormat>,
    },
    ylabel: {
      type: String,
      default: "Value"
    },
    xlabel: {
      type: String,
      default: "Value"
    },
    signalValue: {
      type: Number,
      default: 0.5
    }
  },
  setup(props){
    let width = 1200
    let height = 450

    const plotRoot = ref(null)

    const margin = ({top: 30, right: 20, bottom: 30, left: 60})    

    const plotuuid = ref(uuidv4());

    let x = undefined

    let y = undefined

    const xAxis = g => g
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x).tickFormat((domainValue: any, index: number) => props.barData[index].name).tickSizeOuter(0))
      .call(g => g.append("text")          
          .attr("x", width - margin.right - 20)
          .attr("y", margin.top)
          .attr("fill", "currentColor")
          .attr("text-anchor", "start")
          .text(`${props.xlabel} →`))

    const yAxis = g => g
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).ticks(null,"~s"))
      .call(g => g.select(".domain").remove())
      .call(g => g.append("text")
          .attr("x", -margin.left)
          .attr("y", 10)
          .attr("fill", "currentColor")
          .attr("text-anchor", "start")
          .text(`↑ ${props.ylabel}`))

    let svg : d3.Selection<SVGSVGElement, unknown, HTMLElement, unknown> = undefined;
    let limitline : d3.Selection<SVGLineElement, any, HTMLElement, unknown> = undefined;
    let bars : d3.Selection<SVGGElement, any, HTMLElement, unknown> = undefined;

    onMounted(() => {
      width = plotRoot.value.offsetWidth
      height = plotRoot.value.offsetHeight - 10 // Remove small margin

      svg = d3.select<SVGSVGElement, unknown>(`#svg-content-${plotuuid.value}`)
        .attr("viewBox", `0, 0, ${width}, ${height}`)
        .attr("preserveAspectRatio", "xMinYMin meet")
        .classed('svg-content',true);

      bars = svg.append("g")
          .attr("fill", "#1a9850")

      limitline = svg.append("line")
          .attr("x1", margin.left)
          .attr("x2", width - margin.right)
          .attr("stroke", "red")
          .attr("stroke-dasharray", "8,8");

      updatePlot(props.barData as Array<dataFormat>)
    })

    watch(()=> props.barData as Array<dataFormat>, updatePlot)

    function updatePlot(bd : Array<dataFormat>){
      if(bd.length != 0){      

        svg.selectAll('.axes').remove()

        x = d3.scaleBand<number>()
              .domain(d3.range(bd.length))
              .range([margin.left, width - margin.right])
              .padding(0.1)
        y = d3.scaleLinear()
              .domain([0, d3.max(bd, d => d.value ? d.value : 0)]).nice()
              .range([height - margin.bottom, margin.top])

        limitline
          .attr("y1", y(props.signalValue))
          .attr("y2", y(props.signalValue))

        bars
          .selectAll("rect")
          .data(bd)
          .join("rect")
            .attr("x", (d, i) => x(i))
            .attr("y", d => y(d.value ? d.value : 0))
            .attr("height", d => y(0) - y(d.value ? d.value : 0))
            .attr("width", x.bandwidth());

        svg.append("g")   
          .classed('axes',true)
          .call(xAxis)
          .selectAll(".tick")  
            .select('text')
              .style("text-anchor", "end")
              .attr("dx", "-.8em")
              .attr("dy", ".15em")
              .attr("transform", "rotate(-45)");


        svg.append("g")
          .classed('axes',true)
          .call(yAxis);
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

<style scoped lang="scss">

#pplot{
  display: inline-block;
  position: relative;
  width: 100%;
  height: 100%;
  vertical-align: top;
  overflow: hidden;
}

</style>
