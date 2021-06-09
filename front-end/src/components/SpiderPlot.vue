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

// Spider plot based on http://bl.ocks.org/nbremer/6506614

export default defineComponent({
  name: 'ScatterPlot',
  props: {
    spiderData: {
        type: Array,
        default: ()=>[] as Array<DataFormat[]>,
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

    const margin = ({top: 30, right: 80, bottom: 55, left: 60})    

    const plotuuid = ref(uuidv4());

    let x = undefined

    let y = undefined

    let svg : d3.Selection<SVGSVGElement, unknown, HTMLElement, unknown> = undefined;
    let scatterpoints : d3.Selection<SVGGElement, any, HTMLElement, unknown> = undefined;

    onMounted(() => {
      width = plotRoot.value.offsetWidth
      height = plotRoot.value.offsetHeight - 10 // Remove small margin

      radius = Math.min(width/2, height/2);

      svg = d3.select<SVGSVGElement, unknown>(`#svg-content-${plotuuid.value}`)
        .attr("viewBox", `0, 0, ${width}, ${height}`)
        .attr("preserveAspectRatio", "xMinYMin meet")
        .classed('svg-content',true);      

      updatePlot(props.spiderData as Array<DataFormat[]>)
    })

    watch(()=> props.spiderData as Array<DataFormat[]>, updatePlot)

    function updatePlot(sd : Array<DataFormat[]>){
      if(sd.length != 0){      
        let allAxis = (sd[0].map(function(i){return i.axis}));
        let total = allAxis.length;

        let levels : number = props.levels as number;

        let Format = d3.format('%');

        //Circular segments
        for(let j=0; j<(levels-1); j++){
          let levelFactor = radius*((j+1)/levels);
          svg.selectAll(".levels")
           .data(allAxis)
           .enter()
           .append("svg:line")
           .attr("x1", function(d, i){return levelFactor*(1-Math.sin(i*2 * Math.PI/total));})
           .attr("y1", function(d, i){return levelFactor*(1-Math.cos(i*2 * Math.PI/total));})
           .attr("x2", function(d, i){return levelFactor*(1-Math.sin((i+1)*2 * Math.PI/total));})
           .attr("y2", function(d, i){return levelFactor*(1-Math.cos((i+1)*2 * Math.PI/total));})
           .attr("class", "line")
           .style("stroke", "grey")
           .style("stroke-opacity", "0.75")
           .style("stroke-width", "0.3px")
           .attr("transform", "translate(" + (width/2-levelFactor) + ", " + (height/2-levelFactor) + ")");
        }

        //Text indicating at what % each level is
        for(let j=0; j<levels; j++){
          let levelFactor = radius*((j+1)/levels);
          svg.selectAll(".levels")
           .data([1]) //dummy data
           .enter()
           .append("svg:text")
           .attr("x", function(d){return levelFactor*(1-Math.sin(0));})
           .attr("y", function(d){return levelFactor*(1-Math.cos(0));})
           .attr("class", "legend")
           .style("font-family", "sans-serif")
           .style("font-size", "10px")
           .attr("transform", "translate(" + (width/2-levelFactor) + ", " + (height/2-levelFactor) + ")")
           .attr("fill", "#737373")
           .text(Format((j+1)*1.0/levels));
        }

        // CHECK CODE BELOW

        let series = 0;

        let axis = svg.selectAll(".axis")
            .data(allAxis)
            .enter()
            .append("g")
            .attr("class", "axis");

        axis.append("line")
          .attr("x1", width/2)
          .attr("y1", height/2)
          .attr("x2", function(d, i){return width/2*(1-Math.sin(i*2 * Math.PI/total));})
          .attr("y2", function(d, i){return height/2*(1-Math.cos(i*2 * Math.PI/total));})
          .attr("class", "line")
          .style("stroke", "grey")
          .style("stroke-width", "1px");

        axis.append("text")
          .attr("class", "legend")
          .text(function(d){return d})
          .style("font-family", "sans-serif")
          .style("font-size", "11px")
          .attr("text-anchor", "middle")
          .attr("dy", "1.5em")
          .attr("transform", function(d, i){return "translate(0, -10)"})
          .attr("x", function(d, i){return width/2*(1-Math.sin(i*2 * Math.PI/total))-60*Math.sin(i*2 * Math.PI/total);})
          .attr("y", function(d, i){return height/2*(1-Math.cos(i*2 * Math.PI/total))-20*Math.cos(i*2 * Math.PI/total);});

        let dataValues = [];
        
        sd.forEach(function(y : DataFormat[], x){
          svg.selectAll(".nodes")
          .data(y, function(d : DataFormat, i){
            dataValues.push([
              width/2*(1-(parseFloat(Math.max(d.value, 0)))*Math.sin(i*2 * Math.PI/total)), 
              height/2*(1-(parseFloat(Math.max(d.value, 0)))*Math.cos(i*2 * Math.PI/total))
            ]);
          });

          dataValues.push(dataValues[0]);
          
          svg.selectAll(".area")
                 .data([dataValues])
                 .enter()
                 .append("polygon")
                 .attr("class", "radar-chart-serie"+series)
                 .style("stroke-width", "2px")
                 .style("stroke", "#1a9850")
                 .attr("points",function(d) {
                   let str="";
                   for(let pti=0;pti<d.length;pti++){
                     str=str+d[pti][0]+","+d[pti][1]+" ";
                   }
                   return str;
                  })
                 .style("fill", "#1a9850")
                 .style("fill-opacity", 0.5);
          series++;
        });
        series=0;


        sd.forEach(function(y, x){
          svg.selectAll(".nodes")
          .data(y).enter()
          .append("svg:circle")
          .attr("class", "radar-chart-serie"+series)
          .attr('r', radius)
          .attr("alt", function(j){return Math.max(j.value, 0)})
          .attr("cx", function(j, i){
            dataValues.push([
            width/2*(1-(parseFloat(Math.max(j.value, 0)))*Math.sin(i*2 * Math.PI/total)), 
            height/2*(1-(parseFloat(Math.max(j.value, 0)))*Math.cos(i*2 * Math.PI/total))
          ]);
          return width/2*(1-(Math.max(j.value, 0))*Math.sin(i*2 * Math.PI/total));
          })
          .attr("cy", function(j, i){
            return height/2*(1-(Math.max(j.value, 0))*Math.cos(i*2 * Math.PI/total));
          })
          .attr("data-id", function(j){return j.axis})
          .style("fill", "#1a9850").style("fill-opacity", .9)
          .append("svg:title")
          .text(function(j){return Math.max(j.value, 0)});

          series++;
        });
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