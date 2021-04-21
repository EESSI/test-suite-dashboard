<template>
  <div id="pplot"></div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import * as d3 from "d3";
import legend from "../utils/d3-legend"
import { cars } from '../assets/data'

export default defineComponent({
  name: 'ParallelPlot',
  props: {
    plotData: String,
  },
  setup(){
    const width = 800
    const height = 300

    const margin = ({top: 30, right: 10, bottom: 30, left: 10})    

    const data = cars

    const keys = Object.keys(data[0])    
    const keyz = keys[0] 

    const brushHeight = 50

    const deselectedColor = "#ddd"

    const colors = d3.interpolateBrBG

    const x = new Map(Array.from(keys, key => [key, d3.scaleLinear(d3.extent(data, d => d[key]), [margin.left, width - margin.right])]))

    const y = d3.scalePoint(keys, [margin.top, height - margin.bottom])

    const z = d3.scaleSequential(x.get(keyz).domain().reverse(), colors)

    const label = d => d.name

    const line = d3.line<[string,number][]>()
      .defined(([, value]) => value != null)
      .x(([key, value]) => x.get(String(key))(value))
      .y(([key]) => y(String(key)))

    //const leg = d3.select('#pplot').call(legend,{color: z, title: keyz})

    const svg = d3.select<SVGElement, unknown>('#pplot')
      .create("svg")
      .attr("viewBox", [0, 0, width, height])
      .attr("preserveAspectRatio", "xMinYMin meet")
      .classed('svg-content',true);

    const brush = d3.brushX()
        .extent([
          [margin.left, -(brushHeight / 2)],
          [width - margin.right, brushHeight / 2]
        ])
        .on("start brush end", brushed);

    const path = svg.append("g")
        .attr("fill", "none")
        .attr("stroke-width", 1.5)
        .attr("stroke-opacity", 0.4)
          .selectAll("path")
          .data(data.slice().sort((a:any, b:any) => d3.ascending(a[keyz], b[keyz])))
          .join("path")
            .attr("stroke", (d:any) => z(d[keyz]))
            .attr("d", (d:any) => line(d3.cross<string,number,[string,number][]>(keys, [d], (key:string, d:number) => [key, d[key]])));

    path.append("title")
        .text(label);

    svg.append("g")
      .selectAll("g")
      .data(keys)
      .join("g")
        .attr("transform", d => `translate(0,${y(d)})`)
        .each(function(d) { d3.select(this).call(d3.axisBottom(x.get(d))); })
        .call(g => g.append("text")
          .attr("x", margin.left)
          .attr("y", -6)
          .attr("text-anchor", "start")
          .attr("fill", "currentColor")
          .text(d => d))
        .call(g => g.selectAll("text")
          .clone(true).lower()
          .attr("fill", "none")
          .attr("stroke-width", 5)
          .attr("stroke-linejoin", "round")
          .attr("stroke", "white"))
        .call(brush);

    const selections = new Map();

    function brushed({selection}, key) {
      if (selection === null) selections.delete(key);
      else selections.set(key, selection.map(x.get(key).invert));
      const selected : any[] = [];
      path.each(function(d) {
        const active = Array.from(selections).every(([key, [min, max]]) => d[key] >= min && d[key] <= max);
        d3.select(this).style("stroke", active ? z(d[keyz]) : deselectedColor);
        if (active) {
          d3.select(this).raise();
          selected.push(d);
        }
      });
      svg.property("value", selected).dispatch("input");
    }

    return {}
  }
});
</script>

<style scoped lang="scss">

.pplot{
  display: inline-block;
  position: relative;
  width: 100%;
  padding-bottom: 100%;
  vertical-align: top;
  overflow: hidden;
}

.svg-content {
  display: inline-block;
  position: absolute;
  top: 0;
  left: 0;
}

</style>
