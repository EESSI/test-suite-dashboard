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
  x:number,
  y:number,
  owned:boolean
}

export default defineComponent({
  name: 'ScatterPlot',
  props: {
    scatterData: {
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
    yrange: {
      type: Array,
      default: ()=>[0,1] as Array<number>
    },
    xrange: {
      type: Array,
      default: ()=>[0,1] as Array<number>
    },
    limitline: {
      type: Boolean,
      default: false,
    }
  },
  setup(props){
    const store = useStore()

    const activeJob = computed(()=> {
      return store.state.activeJob      
    })

    const hoverJob = computed(()=> {
      return store.state.hoverJob      
    })

    const pointOpacityTransparent = 0.7
    const pointOpacity = 1

    const colors = {
      normal :      "silver",
      owned :       "#1a9850",
      active :      "#d73027",
      highlighted : "#fee08b",
    }

    let width = 1200
    let height = 450

    const plotRoot = ref(null)

    const margin = ({top: 30, right: 20, bottom: 40, left: 60})    

    const plotuuid = ref(uuidv4());

    let x = undefined

    let y = undefined

    const xAxis = g => g
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x).ticks(null, "~e"))
      .call(g => g.append("text")
          .classed("plot-text-label", true)
          .attr("x", width-margin.right)
          .attr("y", margin.bottom-10)
          .attr("fill", "currentColor")
          .attr("text-anchor", "end")
          .text(`${props.xlabel} →`))

    const yAxis = g => g
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).ticks(null,"~e"))
      .call(g => g.append("text")
          .classed("plot-text-label", true)
          .attr("dominant-baseline", "hanging")
          .attr("x", -margin.left)
          .attr("y", 5)
          .attr("fill", "currentColor")
          .attr("text-anchor", "start")
          .text(`↑ ${props.ylabel}`))

    const grid = g => g
      .attr("stroke", "currentColor")
      .attr("stroke-opacity", 0.1)
      .call(g => g.append("g")
        .selectAll("line")
        .data(x.ticks().filter(t=>!(Math.log10(t) % 1)))
        .join("line")
          .attr("x1", d => 0.5 + x(d))
          .attr("x2", d => 0.5 + x(d))
          .attr("y1", margin.top)
          .attr("y2", height - margin.bottom))
      .call(g => g.append("g")
        .selectAll("line")
        .data(y.ticks().filter(t=>!(Math.log10(t) % 1)))
        .join("line")
          .attr("y1", d => 0.5 + y(d))
          .attr("y2", d => 0.5 + y(d))
          .attr("x1", margin.left)
          .attr("x2", width - margin.right));

    let svg : d3.Selection<SVGSVGElement, unknown, HTMLElement, unknown> = undefined;
    let scatterpoints : d3.Selection<SVGGElement, any, HTMLElement, unknown> = undefined;
    let indicationlines : d3.Selection<SVGGElement, any, HTMLElement, unknown> = undefined;
    let indicationareas : d3.Selection<SVGGElement, any, HTMLElement, unknown> = undefined;

    onMounted(() => {
      width = plotRoot.value.offsetWidth
      height = plotRoot.value.offsetHeight - 10 // Remove small margin

      x = d3.scaleLog<number>()
              .domain(props.xrange as Array<number>).nice()
              .range([margin.left, width - margin.right])
      y = d3.scaleLog<number>()
              .domain(props.yrange as Array<number>).nice()
              .range([height - margin.bottom, margin.top])

      svg = d3.select<SVGSVGElement, unknown>(`#svg-content-${plotuuid.value}`)
        .attr("viewBox", `0, 0, ${width}, ${height}`)
        .attr("preserveAspectRatio", "xMinYMin meet")
        .classed('svg-content',true);      

      svg.append("g")
        .attr("transform", `translate(${margin.left+15},${margin.top+10})`)
        .classed("plot-text-legend", true)
        .call(g=>g.append('g')
          .selectAll("g")
          .data([{text:'Selected', color:colors.active, x:0, y:0},
                 {text:'Highlighted', color:colors.highlighted, x:70, y:0},
                 {text:'Owned',    color:colors.owned,  x:150, y:0},
                 {text:'Others',   color:colors.normal,x:210, y:0}])
          .join("g")
            .attr("transform", (d,i)=>`translate(${d.x},${d.y})`)
            .call(g=> g.append("text")
              .attr("transform", "translate(6,0)")
              .attr("dominant-baseline", "hanging")
              .attr("fill", "currentColor")
              .text(d=>d.text))
            .call(g=> g.append("circle")
              .attr("r", 3)
              .attr("stroke-width", 1.5)
              .attr("cy", 5.5)
              .attr("stroke",(d:any):any => d.color)
              .attr("fill", "none")))
        .call(g=>g.append('g')
          .selectAll("g")
          .data([{text:'Memory bound', color:'purple', x:-7.5, y:20},
                 {text:'Compute bound', color:'blue', x:110, y:20}])
          .join("g")
            .attr("transform", (d,i)=>`translate(${d.x},${d.y})`)
            .call(g=> g.append("text")
              .attr("transform", "translate(20,2)")
              .attr("dominant-baseline", "hanging")
              .attr("fill", "currentColor")
              .text(d=>d.text))
            .call(g=> g.append("rect")
              .attr("height", 15)
              .attr("width", 15)  
              .attr("stroke-width", 1)
              .attr("fill-opacity", 0.1)
              .attr("stroke-opacity", 0.2)
              .attr("stroke",(d:any):any => d.color)
              .attr("fill", (d:any):any => d.color)))

      svg.append("g")
        .call(grid);

      if(props.limitline){
        indicationlines = svg.append("g")
          .call(g=>g
            .append('line')
            .classed('lineone',true)
            .attr("x1", margin.left)
            .attr("x2", x(25))
            .attr("stroke", "#4575b4")
            .attr("y1", y(0.012))
            .attr("y2", y(3000)))
          .call(g=>g
            .append('line')
            .classed('linetwo',true)
            .attr("x1", x(25))
            .attr("x2", width - margin.right)
            .attr("stroke", "#4575b4")
            .attr("y1", y(3000))
            .attr("y2", y(3000)))

        indicationareas = svg.append("g")
          .call(g=>g
            .append('polygon')
              .style("stroke-width", "1px")
              .style("stroke-opacity", 0.2)
              .style("stroke", 'purple')
              .attr("points",function(d) {
                  let str="";
                  [[margin.left, y(props.yrange[0])],
                   [margin.left, y(0.012)],
                   [x(25),y(3000)],
                   [x(25),y(props.yrange[0])]].forEach((d,i)=>{
                    str=str+d[0]+","+d[1]+" ";
                  })
                  return str;
                })
              .style("fill", "purple")
              .style("fill-opacity", 0.1)
              .attr("class", "area"))
          .call(g=>g
            .append('polygon')
              .style("stroke-width", "1px")
              .style("stroke", "blue")
              .style("stroke-opacity", 0.2)
              .attr("points",function(d) {
                  let str="";
                  [[x(25), y(3000)],
                   [x(props.xrange[1]), y(3000)],
                   [x(props.xrange[1]),y(props.yrange[0])],
                   [x(25),y(props.yrange[0])]].forEach((d,i)=>{
                    str=str+d[0]+","+d[1]+" ";
                  })
                  return str;
                })
              .style("fill", "blue")
              .style("fill-opacity", 0.1)
              .attr("class", "area"))
      }

      scatterpoints = svg.append("g")
        .attr("stroke", colors.normal)
        .attr("stroke-width", 1.5)
        .attr("fill", "none")

      updatePlot(props.scatterData as Array<DataFormat>)
    })

    watch(()=> activeJob.value, colorScatterPoints)

    watch(()=> hoverJob.value, colorScatterPoints)

    function colorScatterPoints(){
      let sd = props.scatterData as Array<DataFormat>
      if(sd.length != 0){
        scatterpoints
          .selectAll<SVGCircleElement, DataFormat>("circle")
          .attr('stroke', (d: DataFormat,i)=>d.name==activeJob.value ?
                                             colors.active : d.name==hoverJob.value ? 
                                             colors.highlighted : d.owned ?
                                             colors.owned : colors.normal)
          .attr('stroke-opacity', (d: DataFormat,i)=>d.name==activeJob.value || d.name==hoverJob.value || d.owned ?
                                             pointOpacity : pointOpacityTransparent)
          .attr("stroke-width", (d: DataFormat,i)=>d.name==hoverJob.value?3.0:1.5);

        scatterpoints
          .selectAll<SVGCircleElement, DataFormat>("circle")
          .filter((d:DataFormat)=>d.owned)
          .raise()

        scatterpoints
          .selectAll<SVGCircleElement, DataFormat>("circle")
          .filter((d:DataFormat)=>d.name==activeJob.value)
          .raise()

        scatterpoints
          .selectAll<SVGCircleElement, DataFormat>("circle")
          .filter((d:DataFormat)=>d.name==hoverJob.value)
          .raise()
      }
    }

    watch(()=> props.scatterData as Array<DataFormat>, updatePlot)

    function updatePlot(sd : Array<DataFormat>){
      if(sd.length != 0){      
        svg.selectAll('.axes').remove()

        scatterpoints
          .selectAll("circle")
          .data(sd)
          .join("circle")
            .filter(d=>d.x!=0)
            .attr("cx", d => x(d.x))
            .attr("cy", d => d.y != 0 ? y(d.y) : y(Number.MIN_VALUE))
            .attr("r", 3)
            .on("mouseover", (e,d)=>{
              store.commit("SET_TOOLTIP_POS", [e.pageX, e.pageY])
              store.commit("SET_HOVER_JOB", d.name)
            })
            .on("mousemove", (e)=>{
              store.commit("SET_TOOLTIP_POS", [e.pageX, e.pageY])
            })
            .on("mouseout", ()=>{
              store.commit("SET_TOOLTIP_POS", [Number.MAX_VALUE, Number.MAX_VALUE])
              store.commit("SET_HOVER_JOB", undefined)
            });

        colorScatterPoints()

        svg.append("g")   
          .classed('axes',true)
          .call(xAxis);

        svg.append("g")
          .classed('axes',true)
          .call(yAxis);

        svg.selectAll(".tick text")
          .classed("plot-text-tick", true)
      }
    }

    return { plotRoot, plotuuid }
  }
});
</script>

<style lang="scss">
</style>