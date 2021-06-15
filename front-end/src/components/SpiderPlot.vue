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
  axis:string, 
  value:number,
}

interface AxesFormat {
  axis:string,
  range:number[],
}

// Spider plot based on http://bl.ocks.org/nbremer/6506614

export default defineComponent({
  name: 'ScatterPlot',
  props: {
    spiderData: {
        type: Array,
        default: ()=>[] as Array<DataFormat>,
    },
    axes: {
      type: Array,
      default: ()=>[] as Array<AxesFormat>,
    },
    levels: {
        type: Number,
        default: 6,
    },
  },
  setup(props){
    const store = useStore()    

    let width = 1200
    let height = 450

    let radius = Math.min(width/2, height/2);

    const plotRoot = ref(null)

    const margin = ({top: 10, right: 10, bottom: 20, left: 10})    

    const plotuuid = ref(uuidv4());

    let x = undefined

    let y = undefined

    let scales = undefined

    let svg : d3.Selection<SVGSVGElement, unknown, HTMLElement, unknown> = undefined;
    let polygons : d3.Selection<SVGPolygonElement, any, HTMLElement, unknown> = undefined;

    onMounted(() => {
      width = plotRoot.value.offsetWidth
      height = plotRoot.value.offsetHeight - 10 // Remove small margin

      radius = Math.min((width-(margin.left+margin.right))/2, (height - (margin.top+margin.bottom))/2);

      svg = d3.select<SVGSVGElement, unknown>(`#svg-content-${plotuuid.value}`)
        .attr("viewBox", `0, 0, ${width}, ${height}`)
        .attr("preserveAspectRatio", "xMinYMin meet")
        .classed('svg-content',true);      

      let axes = props.axes as Array<AxesFormat>

      let allAxis = axes.map(function(d){return d.axis});
      let total = allAxis.length;
      let levels : number = props.levels as number;

      //Circular segments
      for(let j=0; j<(levels-1); j++){
        let levelFactor = radius*((j+1)/levels);
        svg.selectAll(".levels")
         .data(allAxis)
         .enter()
         .append("svg:line")
         .attr("x1", function(d, i){return width/2 - levelFactor*(Math.sin(i*2 * Math.PI/total));})
         .attr("y1", function(d, i){return height/2 - levelFactor*(Math.cos(i*2 * Math.PI/total));})
         .attr("x2", function(d, i){return width/2 - levelFactor*(Math.sin((i+1)*2 * Math.PI/total));})
         .attr("y2", function(d, i){return height/2 - levelFactor*(Math.cos((i+1)*2 * Math.PI/total));})
         .attr("class", "line")
         .style("stroke", "grey")
         .style("stroke-opacity", "0.75")
         .style("stroke-width", "0.3px");
      }

      let axis = svg.selectAll(".axis")
        .data(allAxis)
        .enter()
        .append("g")
        .attr("class", "axis");

      axis.append("line")
          .attr("x1", width/2)
          .attr("y1", height/2)
          .attr("x2", function(d, i){return width/2 - radius*(Math.sin(i*(2 * Math.PI)/total));})
          .attr("y2", function(d, i){return height/2 - radius*(Math.cos(i*(2 * Math.PI)/total));})
          .attr("class", "line")
          .style("stroke", "grey")
          .style("stroke-width", "1px");

      axis.append("text")
          .attr("class", "legend")
          .text(function(d){return d})
          .attr("text-anchor", "middle")
          .attr("font-size", "0.75rem")
          .attr("x", function(d, i){return width/2 - radius*(Math.sin(i*2 * Math.PI/total))*(i==0?1.05:1.2);}) // Slightly the top label down with conditional operator
          .attr("y", function(d, i){return height/2 - radius*(Math.cos(i*2 * Math.PI/total))*(i==0?1.05:1.2);});

      // Scales
      scales = axes.reduce((accu, d, i)=>{
        accu[d.axis] = { x:d3.scaleLinear(d.range, [width/2, width/2 - radius*(Math.sin(i*(2 * Math.PI)/total))]), 
                         y:d3.scaleLinear(d.range, [height/2, height/2 - radius*(Math.cos(i*(2 * Math.PI)/total))]) }
        return accu
      }, {})


      updatePlot(props.spiderData as Array<DataFormat>)
    })

    watch(()=> props.spiderData as Array<DataFormat>, updatePlot)

    function updatePlot(sd : Array<DataFormat>){
      if(sd.length != 0){      

        svg.selectAll(".area").remove();

        svg.selectAll(".area")
          .data([sd])
          .enter()
          .append("polygon")
          .style("stroke-width", "2px")
          .style("stroke", "#1a9850")
          .attr("points",function(d) {
              let str="";
              d.forEach((d,i)=>{
                let x = scales[d.axis].x
                let y = scales[d.axis].y
                str=str+x(d.value)+","+y(d.value)+" ";
              })
              return str;
            })
          .style("fill", "#1a9850")
          .style("fill-opacity", 0.5)
          .attr("class", "area");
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