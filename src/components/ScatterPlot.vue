<template>
  <div class="d-flex justify-content-center align-items-center flex-column w-100 h-100">
    <div ref="plotRoot" class="d-flex position-relative justify-content-center align-items-center flex-column w-100 h-100">
      <img src="@/assets/home.png" class="img-button" @click="resetView"/>
      <!-- <div class="xyindicator"><pre>{{xyinfo}}</pre></div> -->
      <svg :id="`svg-content-${plotuuid}`"></svg>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, onMounted, watch, computed, toRefs, ref, PropType } from 'vue';
import { useStore } from 'vuex'
import * as d3 from "d3";
import pkg from 'uuid';
const {v4} = pkg;
import colors from '@/utils/colors'
import { SYSTEMROOFLINEINFORMATION, SYSTEMPARTTIONS } from '@/utils/systemInfo';

interface DataFormat {
  name:string, 
  metaData: any,
  x:number,
  y:number,
}

enum Precision{
  'DOUBLE' = 1,
  'SINGLE' = 2,
  'HALF' = 4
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
    limitlinecurve: {
      type: Function as PropType<(number)=>number>,
      default: (x:number)=>Math.min(x**2),
    },
    limitlinecurveinverse: {
      type: Function as PropType<(number)=>number>,
      default: (x:number)=>Math.min(x**2),
    },
    rpeak:{
      type:Number,
      default: 3060,
    }
  },
  emits: ['onActive', 'onHover', 'onMove'],
  setup(props, { emit }){
    const store = useStore()

    const activeApplication = computed(()=> {
      return store.state.ear.activeApplication      
    })

    const hoverApplication = computed(()=> {
      return store.state.ear.hoverApplication      
    })

    const pointOpacityTransparent = 0.7
    const pointOpacity = 1

    let width = 1200
    let height = 450

    const plotRoot = ref(null)

    const margin = ({top: 30, right: 20, bottom: 40, left: 60})    

    const plotuuid = ref(v4());

    const xyinfo = ref(null)

    let x = undefined

    let y = undefined

    let rooflineScales = {}

    let rooflineLabelOffset = [25,-5]

    const pointSize =4

    const zoom : d3.ZoomBehavior<SVGSVGElement, unknown> = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 32])
      .on("zoom", zoomed);
    let xzoom = undefined
    let yzoom = undefined

    const xAxis = (g, x) => g
      .call(d3.axisBottom(x).ticks(null, "~e"))

    const yAxis = (g, y) => g
      .call(d3.axisLeft(y).ticks(null,"~e"))

    const grid = (g,x,y) => g
      .attr("stroke", "currentColor")
      .attr("stroke-opacity", 0.1)
      .call(g => g
        .selectAll(".x")
        .data(x.ticks().filter(t=>!(Math.log10(t) % 1)))
        .join(
          enter => enter.append("line").attr("class","x")
                        .attr("y1", margin.top)
                        .attr("y2", height - margin.bottom),
          update => update,
          exit => exit.remove()
        )
          .attr("x1", d => 0.5 + x(d))
          .attr("x2", d => 0.5 + x(d)))
      .call(g => g
        .selectAll(".y")
        .data(y.ticks().filter(t=>!(Math.log10(t) % 1)))
        .join(
          enter => enter.append("line").attr("class","y")
                        .attr("x1", margin.left)
                        .attr("x2", width-margin.right),
          update => update,
          exit => exit.remove()
        )
          .attr("y1", d => 0.5 + y(d))
          .attr("y2", d => 0.5 + y(d)));

    let svg : d3.Selection<SVGSVGElement, unknown, HTMLElement, unknown> = undefined;
    let scatterpoints : d3.Selection<SVGGElement, any, HTMLElement, unknown> = undefined;
    let indicationlines : d3.Selection<SVGGElement, any, HTMLElement, unknown> = undefined;
    // let indicationareas : d3.Selection<SVGGElement, any, HTMLElement, unknown> = undefined;
    let gGrid : d3.Selection<SVGGElement, any, HTMLElement, unknown> = undefined;
    let gxaxis : d3.Selection<SVGGElement, any, HTMLElement, unknown> = undefined;
    let gyaxis : d3.Selection<SVGGElement, any, HTMLElement, unknown> = undefined;

    onMounted(() => {
      width = plotRoot.value.offsetWidth
      height = plotRoot.value.offsetHeight - 10 // Remove small margin

      x = d3.scaleLog<number>()
              .domain(props.xrange as Array<number>).nice()
              .range([margin.left, width - margin.right])
      y = d3.scaleLog<number>()
              .domain(props.yrange as Array<number>).nice()
              .range([height - margin.bottom, margin.top])

      zoom.translateExtent([[x(1e-15), y(1e8)],[x(1e10), y(1e-10)]])

      xzoom = x
      yzoom = y

      svg = d3.select<SVGSVGElement, unknown>(`#svg-content-${plotuuid.value}`)
        .attr("viewBox", `0, 0, ${width}, ${height}`)
        .attr("preserveAspectRatio", "xMinYMin meet")
        .on('mousemove',(e)=>{
          xyinfo.value = `x: ${String(xzoom.invert(e.offsetX)).padStart(25, " ")}\ny: ${String(yzoom.invert(e.offsetY)).padStart(25, " ")}`
        })
        .classed('svg-content',true);      

      // Legend
      svg.append("g")
        .attr("transform", `translate(${margin.left+15},${margin.top+10})`)
        .classed("plot-text-legend", true)
        .call(g=>g.append('g')
          .selectAll("g")
          .data([{text:'Selected', color:colors.active, x:0, y:0, width:3.0},
                 {text:'Highlighted', color:colors.highlighted, x:70, y:0, width:3.0},
                 {text:'Queried jobs', color:colors.other,x:150, y:0, width:1.5}])
          .join("g")
            .attr("transform", (d,i)=>`translate(${d.x},${d.y})`)
            .call(g=> g.append("text")
              .attr("transform", "translate(6,0)")
              .attr("dominant-baseline", "hanging")
              .attr("fill", "currentColor")
              .text(d=>d.text))
            .call(g=> g.append("circle")
              .attr("r", pointSize)
              .attr("stroke-width", (d:any):any => d.width)
              .attr("cy", 5.5)
              .attr("stroke",(d:any):any => d.color)
              .attr("fill", "none")))

      // Grid of the graph
      gGrid = svg.append("g")
        .call(grid, x, y);

      // Xaxis with label
      gxaxis = svg.append("g")
            .attr("transform", `translate(0,${height - margin.bottom})`)
            .call(g => g.append("text")
              .classed("plot-text-label", true)
              .attr("x", width-margin.right)
              .attr("y", margin.bottom-10)
              .attr("fill", "currentColor")
              .attr("text-anchor", "end")
              .text(`${props.xlabel} →`))
            .call(xAxis, x);

      // Yaxis with label
      gyaxis = svg.append("g")
            .attr("transform", `translate(${margin.left},0)`)
            .call(g => g.append("text")
              .classed("plot-text-label", true)
              .attr("dominant-baseline", "hanging")
              .attr("x", -margin.left)
              .attr("y", 5)
              .attr("fill", "currentColor")
              .attr("text-anchor", "start")
              .text(`↑ ${props.ylabel}`))
            .call(yAxis, y);

      indicationlines = svg.append("g")

      Object.keys(SYSTEMROOFLINEINFORMATION).forEach((system)=>{

        adjustRooflineScale(system,undefined,Precision.HALF) // set roofline to single precision

        let systemSpecificLines = indicationlines.append('g')
                                    .attr("id", `${system}-lines`)

        systemSpecificLines
          .call(g=>g
            .append('line')
            .attr("id", `memLine`)
            .attr("x1", x.range()[0])
            .attr("x2", x(rooflineScales[system].invert(rooflineScales[system].range()[1])))
            .attr("stroke", "lightgray")
            .attr("y1", y(rooflineScales[system](x.domain()[0])))
            .attr("y2", y(rooflineScales[system].range()[1]))
          )     
          .call(g=>g
            .append('line')
            .attr("id", `HPCPULine`)
            .attr("x1", x(rooflineScales[system].invert(rooflineScales[system].range()[1])))
            .attr("x2", x.range()[1])
            .attr("stroke", "lightgray")
            .attr("y1", y(rooflineScales[system].range()[1]))
            .attr("y2", y(rooflineScales[system].range()[1]))
          )

        systemSpecificLines
          .call(g=>g
            .append('text')
            .attr("id", `lineLabelHP`)
            .attr("x", width-margin.right)
            .attr("text-anchor", "end")
            .attr("fill", "lightgray")
            .attr("y", y(rooflineScales[system].range()[1]) + rooflineLabelOffset[1])
            .text(`${system} HP`)
          ) 


        adjustRooflineScale(system, undefined, Precision.SINGLE) // set roofline to double precision

        systemSpecificLines
          .call(g=>g
            .append('line')
            .attr("id", `SPCPULine`)
            .attr("x1", x(rooflineScales[system].invert(rooflineScales[system].range()[1])))
            .attr("x2", x.range()[1])
            .attr("stroke", "lightgray")
            .attr("y1", y(rooflineScales[system].range()[1]))
            .attr("y2", y(rooflineScales[system].range()[1]))
          )

        systemSpecificLines
          .call(g=>g
            .append('text')
            .style('display', 'none')
            .attr("id", `lineLabelSP`)
            .attr("x", width-margin.right)
            .attr("text-anchor", "end")
            .attr("fill", "lightgray")
            .attr("y", y(rooflineScales[system].range()[1])+ rooflineLabelOffset[1])
            .text(`${system} SP`)
          ) 
        
          adjustRooflineScale(system, undefined, Precision.SINGLE) // set roofline to double precision

        systemSpecificLines
          .call(g=>g
            .append('line')
            .attr("id", `DPCPULine`)
            .attr("x1", x(rooflineScales[system].invert(rooflineScales[system].range()[1])))
            .attr("x2", x.range()[1])
            .attr("stroke", "lightgray")
            .attr("y1", y(rooflineScales[system].range()[1]))
            .attr("y2", y(rooflineScales[system].range()[1]))
          )

        systemSpecificLines
          .call(g=>g
            .append('text')
            .style('display', 'none')
            .attr("id", `lineLabelDP`)
            .attr("x", width-margin.right)
            .attr("text-anchor", "end")
            .attr("fill", "lightgray")
            .attr("y", y(rooflineScales[system].range()[1])+ rooflineLabelOffset[1])
            .text(`${system} DP`)
          ) 
      })

      scatterpoints = svg.append("g")
        .attr("stroke", colors.other)
        .attr("stroke-width", 1.5)
        .attr("fill", colors.other)
        .attr("fill-opacity", 0.1)

      svg.call(zoom).call(zoom.transform, d3.zoomIdentity);

      updatePlot(props.scatterData as Array<DataFormat>)
    })

    watch(()=> activeApplication.value, ()=>{updateRooflines();colorScatterPoints()})

    watch(()=> hoverApplication.value, ()=>{colorScatterPoints()})

    // Adjustment of the roofline scales based on the nr of cores
    function adjustRooflineScale(system, nrOfCores=undefined, precision : Precision = Precision.DOUBLE){
      if(!nrOfCores){ //default to full node when nrOfCores not given
        nrOfCores = SYSTEMROOFLINEINFORMATION[system].nrOfCores
      }

      let DPRPeakSingleCore = SYSTEMROOFLINEINFORMATION[system].DPRPeakSingleCore
      let DRAMBandWidth = SYSTEMROOFLINEINFORMATION[system].DRAMBandWidth

      let y1 = (1./(nrOfCores*1000000000000.0))*DPRPeakSingleCore*nrOfCores*precision
      let y2 = DPRPeakSingleCore*nrOfCores*precision

      let x1 = y1/DRAMBandWidth
      let x2 = y2/DRAMBandWidth

      if(!rooflineScales[system]){
        rooflineScales[system] = d3.scaleLinear()
      }

      rooflineScales[system].domain([x1,x2]).range([y1,y2])
    }

    function zoomed({transform}) {
      xzoom = transform.rescaleX(x).interpolate(d3.interpolateRound);
      yzoom = transform.rescaleY(y).interpolate(d3.interpolateRound);
      scatterpoints
        .selectAll<SVGCircleElement, DataFormat>('circle')
        .style("display", (d: DataFormat)=>yzoom(d.y)>margin.top && yzoom(d.y)<height-margin.bottom ?
                                xzoom(d.x)<width-margin.right && xzoom(d.x)>margin.left ?
                                'inline':'none':'none')
        .attr("transform", transform)
        .attr("r", pointSize/transform.k)
        .attr("stroke-width", 1.5/transform.k);
      gGrid.call(grid, xzoom, yzoom);
      gxaxis.call(xAxis, xzoom);
      gyaxis.call(yAxis, yzoom);

      updateRooflines()
    }

    function recalculateLinePoints(system){
      /*
        Calculate the roofline points like this
        (x2,y2) _ _ _ (x3,y3) <-- these are always xMax and y3=y2
          /
         /
      (x1,y1)   
      */
      let xOnYdomain0 = xzoom(rooflineScales[system].invert(yzoom.domain()[0]))
      let xMemDomainEnd = xzoom(rooflineScales[system].domain()[1])
      let xMin = x.range()[0]
      let xMax = x.range()[1]
      let xOnYdomain1 = xzoom(rooflineScales[system].invert(yzoom.domain()[1]))

      let x1 = Math.max(xMin, xOnYdomain0)

      let x2 = Math.max(xMin, 
                        Math.min(xMax,
                          Math.min(xOnYdomain1, xMemDomainEnd)
                        )
    )

      let yOnXdomain0 = yzoom(rooflineScales[system](xzoom.domain()[0]))
      let yOnXdomain1 = yzoom(rooflineScales[system](xzoom.domain()[1]))
      let yMin = y.range()[1]
      let yMax = y.range()[0]
      let yOnRpeak = yzoom(rooflineScales[system].range()[1])

      let y1 = Math.max(yMin, Math.min(yMax, Number.isNaN(yOnXdomain0) ? Number.MAX_VALUE : yOnXdomain0))  
      let y2 = Math.max(yMin, Math.max(yOnXdomain1,yOnRpeak))
      return [x1, x2, y1, y2]
    }

    function colorScatterPoints(){
      let sd = props.scatterData as Array<DataFormat>
      if(sd.length != 0){
        let transform = d3.zoomTransform(svg.node());

        scatterpoints
          .selectAll<SVGCircleElement, DataFormat>("circle")
          .classed("focus",(d: DataFormat)=>d.name==activeApplication.value || d.name==hoverApplication.value)
          .attr('stroke', (d: DataFormat,i)=>d.name==activeApplication.value ?
                                             colors.active : d.name==hoverApplication.value ? 
                                             colors.highlighted : colors.other)
          .attr('fill', (d: DataFormat,i)=>d.name==activeApplication.value ?
                                             colors.active : d.name==hoverApplication.value ? 
                                             colors.highlighted : colors.other)
          .attr('stroke-opacity', (d: DataFormat,i)=>d.name==activeApplication.value || d.name==hoverApplication.value ?
                                             pointOpacity : pointOpacityTransparent)
          .attr("stroke-width", (d: DataFormat,i)=>d.name==hoverApplication.value || d.name==activeApplication.value?3.0/transform.k:1.5/transform.k)
          .filter((d:DataFormat)=>d.name==activeApplication.value || d.name==hoverApplication.value)
            .raise()
      }
    }

    function updateRooflines(){
      let appInfo = store.state.ear.applicationData.find((a)=>a.sig_id == activeApplication.value) 
      let partition = undefined
      let node_nr = undefined
      let architecture = undefined
      if(appInfo){
        partition = appInfo.node_ids[0].slice(0,3)
        node_nr = appInfo.node_ids[0].slice(3)
        architecture = Object.keys(SYSTEMPARTTIONS[partition]).find((arch)=>node_nr > SYSTEMPARTTIONS[partition][arch][0] && node_nr < SYSTEMPARTTIONS[partition][arch][1])
      }
      
      Object.keys(SYSTEMROOFLINEINFORMATION).forEach((system)=>{
        adjustRooflineScale(system,undefined,Precision.HALF)
        let [x1,x2,y1,y2] = recalculateLinePoints(system)
        let sameArchitecture = architecture == system;
        let visible = architecture == undefined ? true : sameArchitecture ? true : false;
        
        let systemSpecificLines = indicationlines.select(`#${system}-lines`)

        systemSpecificLines
          .select(`#memLine`)
            .style("display", ()=>y1>margin.top+1 && 
                                  y2<height-margin.bottom-1 &&
                                  x1<width-margin.right &&
                                  x2>margin.left ? 'inline':'none')
            .attr("stroke", ()=>sameArchitecture? "gray" :"lightgray")
            .attr("stroke-width", ()=>sameArchitecture? 2 :1)
            .attr("stroke-opacity", ()=>sameArchitecture? 1 :0.3)
            .attr("x1", x1)
            .attr("x2", x2)
            .attr("y1", y1)
            .attr("y2", y2)

        systemSpecificLines
          .select(`#HPCPULine`)
            .style("display", ()=>y2>margin.top+1 &&
                                  y2<height-margin.bottom-1?'inline':'none')
            .attr("stroke", ()=>sameArchitecture? "gray" :"lightgray")
            .attr("stroke-width", ()=>sameArchitecture? 2 :1)
            .attr("stroke-opacity", ()=>sameArchitecture? 1 :0.3)
            .attr("x1", x2)
            .attr("y1", y2)
            .attr("y2", y2)

        systemSpecificLines
          .select(`#lineLabelHP`)
            .style('display', ()=>sameArchitecture?'inline':'none')
            .attr("y", y2 + rooflineLabelOffset[1])
            .attr("fill", ()=>sameArchitecture? "darkgray" :"lightgray")
            .attr("stroke-opacity", ()=>sameArchitecture? 1 :0.3)

        adjustRooflineScale(system, undefined, Precision.SINGLE)
        let coords = recalculateLinePoints(system)
        x2 = coords[1]
        y2 = coords[3]
        

        systemSpecificLines
          .select(`#SPCPULine`)
            .style("display", ()=>y2>margin.top+1 &&
                                  y2<height-margin.bottom-1 ?'inline':'none')
            .attr("stroke", ()=>sameArchitecture? "gray" :"lightgray")
            .attr("stroke-width", ()=>sameArchitecture? 2 :1)
            .attr("stroke-opacity", ()=>sameArchitecture? 1 :0.3)
            .attr("x1", x2)
            .attr("y1", y2)
            .attr("y2", y2)

        systemSpecificLines
          .select(`#lineLabelSP`)
            .style('display', ()=>sameArchitecture?'inline':'none')
            .attr("y", y2 + rooflineLabelOffset[1])
            .attr("fill", ()=>sameArchitecture? "darkgray" :"lightgray")
            .attr("stroke-opacity", ()=>sameArchitecture? 1 :0.3)

        adjustRooflineScale(system, undefined, Precision.DOUBLE)
        coords = recalculateLinePoints(system)
        x2 = coords[1]
        y2 = coords[3]

        systemSpecificLines
          .select(`#DPCPULine`)
            .style("display", ()=>y2>margin.top+1 &&
                                  y2<height-margin.bottom-1 ?'inline':'none')
            .attr("stroke", ()=>sameArchitecture? "gray" :"lightgray")
            .attr("stroke-width", ()=>sameArchitecture? 2 :1)
            .attr("stroke-opacity", ()=>sameArchitecture? 1 :0.3)
            .attr("x1", x2)
            .attr("y1", y2)
            .attr("y2", y2)

        systemSpecificLines
          .select(`#lineLabelDP`)
            .style('display', ()=>sameArchitecture?'inline':'none')
            .attr("y", y2 + rooflineLabelOffset[1])
            .attr("fill", ()=>sameArchitecture? "darkgray" :"lightgray")
            .attr("stroke-opacity", ()=>sameArchitecture? 1 :0.3)

        if(sameArchitecture){
          systemSpecificLines.raise()
        }
      })
    }

    watch(()=> props.scatterData as Array<DataFormat>, updatePlot)

    function updatePlot(sd : Array<DataFormat>){
      if(sd.length != 0){      
        let transform = d3.zoomTransform(svg.node());

        scatterpoints
          .selectAll("circle")
          .attr("r", pointSize)
          .attr("stroke-width", 1.5/transform.k)
          .data(sd)
          .join("circle")
            .filter(d=>d.x!=0)
            .attr("cx", d => x(d.x))
            .attr("cy", d => d.y != 0 ? y(d.y) : y(Number.MIN_VALUE))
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

        colorScatterPoints()

        svg.selectAll(".tick text")
          .classed("plot-text-tick", true)

        svg.transition()
          .duration(750).call(zoom.transform, d3.zoomIdentity);
      }
    }

    function resetView(){
      svg.transition()
        .duration(750).call(zoom.transform, d3.zoomIdentity);
    }

    return { plotRoot, plotuuid, resetView, xyinfo }
  }
});
</script>

<style lang="scss">
  .img-button{
    width:25px;
    height:25px;
    top:35px;
    right:20px;
    cursor:pointer;
    position:absolute;
    border-radius: 4px;
    border: 1px solid rgba(0,0,0,.125);
    background: rgba(238, 238, 238, 0.7);
  }

  .xyindicator{
    top:65px;
    right:25px;
    position: absolute;
  }

  .img-button:hover {
    background-color: rgba(200,200,255,0.7);
  }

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
