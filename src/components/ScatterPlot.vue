<template>
  <div class="d-flex justify-content-center align-items-center flex-column w-100 h-100">
    <div ref="plotRoot" class="d-flex position-relative justify-content-center align-items-center flex-column w-100 h-100">
      <img src="@/assets/home.png" class="img-button" @click="resetView"/>
      <div class="xyindicator">{{xyinfo}}</div>
      <svg :id="`svg-content-${plotuuid}`"></svg>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, onMounted, watch, computed, toRefs, ref, PropType } from 'vue';
import { useStore } from 'vuex'
import * as d3 from "d3";
import { v4 as uuidv4 } from 'uuid';
import colors from '@/utils/colors'

interface DataFormat {
  name:string, 
  metaData: any,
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
  setup(props){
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

    const plotuuid = ref(uuidv4());

    const xyinfo = ref(null)

    let x = undefined

    let y = undefined

    const pointSize =4

    const zoom : d3.ZoomBehavior<SVGSVGElement, unknown> = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 32])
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
    let indicationareas : d3.Selection<SVGGElement, any, HTMLElement, unknown> = undefined;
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

      xzoom = x
      yzoom = y

      svg = d3.select<SVGSVGElement, unknown>(`#svg-content-${plotuuid.value}`)
        .attr("viewBox", `0, 0, ${width}, ${height}`)
        .attr("preserveAspectRatio", "xMinYMin meet")
        .on('mousemove',(e)=>{
          xyinfo.value = `xclient: ${e.offsetX}, yclient: ${e.offsetY}, x: ${xzoom.invert(e.offsetX)}, y: ${yzoom.invert(e.offsetY)}`
        })
        .classed('svg-content',true);      

      svg.append("g")
        .attr("transform", `translate(${margin.left+15},${margin.top+10})`)
        .classed("plot-text-legend", true)
        .call(g=>g.append('g')
          .selectAll("g")
          .data([{text:'Selected', color:colors.active, x:0, y:0},
                 {text:'Highlighted', color:colors.highlighted, x:70, y:0},
                 {text:'Owned',    color:colors.owned,  x:150, y:0},
                 {text:'Others',   color:colors.other,x:210, y:0}])
          .join("g")
            .attr("transform", (d,i)=>`translate(${d.x},${d.y})`)
            .call(g=> g.append("text")
              .attr("transform", "translate(6,0)")
              .attr("dominant-baseline", "hanging")
              .attr("fill", "currentColor")
              .text(d=>d.text))
            .call(g=> g.append("circle")
              .attr("r", pointSize)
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

      gGrid = svg.append("g")
        .call(grid, x, y);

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

      if(props.limitline){

        indicationlines = svg.append("g")
          .call(g=>g
            .append('line')
            .attr("class", 'lineone')
            .attr("x1", ()=>{
              let xy0 = (props.limitlinecurveinverse  as (x:number)=>number)(props.yrange[0])
              return xy0 > x.range[0] ? x(xy0) : x(props.xrange[0])
            })
            .attr("x2", x((props.limitlinecurveinverse  as (x:number)=>number)(props.rpeak as number)))
            .attr("stroke", "#4575b4")
            .attr("y1", ()=>{
              let xy0 = (props.limitlinecurveinverse  as (x:number)=>number)(props.yrange[0])
              return xy0 > x.range[0] ? y(props.yrange[0]) : y((props.limitlinecurve as (x:number)=>number)(props.xrange[0]))
            })
            .attr("y2", y(props.rpeak as number)))
          .call(g=>g
            .append('line')
            .attr("class", 'linetwo')
            .attr("x1", x((props.limitlinecurveinverse as (x:number)=>number)(props.rpeak as number)))
            .attr("x2", width - margin.right)
            .attr("stroke", "#4575b4")
            .attr("y1", y(props.rpeak as number))
            .attr("y2", y(props.rpeak as number)))

        indicationareas = svg.append("g")
          .call(g=>g
            .append('polygon')
              .attr('class', "memboundarea")
              .style("stroke-width", "1px")
              .style("stroke-opacity", 0.2)
              .style("stroke", 'purple')
              .attr("points",function(d) {
                  let str="";
                  let xy0 = (props.limitlinecurveinverse  as (x:number)=>number)(props.yrange[0]);
                  let xleft = xy0 > x.range[0] ? x(xy0) : x(props.xrange[0]);
                  let yleft = xy0 > x.range[0] ? y(props.yrange[0]) : y((props.limitlinecurve as (x:number)=>number)(props.xrange[0]));
                  [[xleft, y(props.yrange[0])], 
                   [xleft, yleft],
                   [x((props.limitlinecurveinverse as (x:number)=>number)(props.rpeak as number)), y(props.rpeak as number)],
                   [x((props.limitlinecurveinverse as (x:number)=>number)(props.rpeak as number)), y(props.yrange[0])]].forEach((d,i)=>{
                    str=str+d[0]+","+d[1]+" ";
                  })
                  return str;
                })
              .style("fill", "purple")
              .style("fill-opacity", 0.1))
          .call(g=>g
            .append('polygon')
              .attr('class', "cpuboundarea")
              .style("stroke-width", "1px")
              .style("stroke", "blue")
              .style("stroke-opacity", 0.2)
              .attr("points",function(d) {
                  let str="";
                  [[x((props.limitlinecurveinverse as (x:number)=>number)(props.rpeak as number)), y(props.rpeak as number)],
                   [width - margin.right, y(props.rpeak as number)],
                   [width - margin.right, y(props.yrange[0])],
                   [x((props.limitlinecurveinverse as (x:number)=>number)(props.rpeak as number)), y(props.yrange[0])]].forEach((d,i)=>{
                    str=str+d[0]+","+d[1]+" ";
                  })
                  return str;
                })
              .style("fill", "blue")
              .style("fill-opacity", 0.1))
      }

      scatterpoints = svg.append("g")
        .attr("stroke", colors.other)
        .attr("stroke-width", 1.5)
        .attr("fill", colors.other)
        .attr("fill-opacity", 0.1)

      svg.call(zoom).call(zoom.transform, d3.zoomIdentity);

      updatePlot(props.scatterData as Array<DataFormat>)
    })

    watch(()=> activeApplication.value, colorScatterPoints)

    watch(()=> hoverApplication.value, colorScatterPoints)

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

      let [x1,x2,y1,y2] = recalculateLinePoints()

      indicationlines
        .select('.lineone')
          .style("display", ()=>y1>margin.top+1? 
                                y2<height-margin.bottom-1?
                                x1<width-margin.right?
                                x2>margin.left?'inline':'none':'none':'none':'none')
          .attr("x1", x1)
          .attr("x2", x2)
          .attr("y1", y1) 
          .attr("y2", y2)

      indicationlines
        .select('.linetwo')
          .style("display", ()=>y2>margin.top+1?
                                y2<height-margin.bottom-1?'inline':'none':'none')
          .attr("x1", x2)
          .attr("y1", y2)
          .attr("y2", y2)

      indicationareas
        .selectAll('.memboundarea')
          .style("display", ()=>
                                x1>width - margin.right -1&&x2>width - margin.right -1? 'none':
                                x1<margin.left+1&&x2<margin.left+1 && y1>height-margin.bottom-1? 'none':
                                y2>height-margin.bottom-1? 'none':
                                'inline')
          .attr("points",function(d) {
                  let str="";
                  [[x1, yzoom.range()[0]],
                   [x1, y1],
                   [x2, y2],
                   [Math.max(xzoom.range()[0],Math.min(xzoom((props.limitlinecurveinverse as (x:number)=>number)(props.rpeak as number)),xzoom.range()[1])), y2],
                   [Math.max(xzoom.range()[0],Math.min(xzoom((props.limitlinecurveinverse as (x:number)=>number)(props.rpeak as number)),xzoom.range()[1])), yzoom.range()[0]]].forEach((d,i)=>{
                    str=str+d[0]+","+d[1]+" ";
                  })
                  return str;
                })

      indicationareas
        .selectAll('.cpuboundarea')
          .style("display", ()=> y2<height-margin.bottom-1?'inline':'none')
          .attr("points",function(d) {
                  let str="";
                  [[Math.max(xzoom.range()[0],Math.min(xzoom((props.limitlinecurveinverse as (x:number)=>number)(props.rpeak as number)),xzoom.range()[1])), y2],
                   [xzoom.range()[1], y2],
                   [xzoom.range()[1],yzoom.range()[0]],
                   [Math.max(xzoom.range()[0],Math.min(xzoom((props.limitlinecurveinverse as (x:number)=>number)(props.rpeak as number)),xzoom.range()[1])),yzoom.range()[0]]].forEach((d,i)=>{
                    str=str+d[0]+","+d[1]+" ";
                  })
                  return str;
                })
    }

    function recalculateLinePoints(){
      let xrpeak = xzoom((props.limitlinecurveinverse as (x:number)=>number)(props.rpeak as number))
      let xydomain0 = xzoom((props.limitlinecurveinverse as (x:number)=>number)(yzoom.domain()[0]))
      let x1 = Math.max(margin.left, xydomain0)
      let x2 = Math.max(margin.left, 
                        Math.min(xzoom(Math.min(xzoom.domain()[1], (props.limitlinecurveinverse as (x:number)=>number)(props.rpeak as number))),
                                 Math.min(width-margin.right, 
                                          xzoom((props.limitlinecurveinverse as (x:number)=>number)(yzoom.domain()[1]))
                                          )
                                 )
                        )
      let y1 = Math.max(margin.top, 
                        yzoom((props.limitlinecurve as (x:number)=>number)(Math.max((props.limitlinecurveinverse as (x:number)=>number)(yzoom.domain()[0]),
                                                                                 xzoom.domain()[0]))))
      let y2 = Math.max(margin.top, 
                        yzoom(Math.min(props.rpeak as number, 
                                    (props.limitlinecurve as (x:number)=>number)(xzoom.domain()[1]))))
      return [x1, x2, y1, y2]
    }

    function colorScatterPoints(){
      let sd = props.scatterData as Array<DataFormat>
      if(sd.length != 0){
        let transform = d3.zoomTransform(svg.node());

        scatterpoints
          .selectAll<SVGCircleElement, DataFormat>("circle")
          .classed("focus",(d: DataFormat)=>d.name==activeApplication.value?.job_id || d.name==hoverApplication.value?.job_id)
          .attr('stroke', (d: DataFormat,i)=>d.name==activeApplication.value?.job_id ?
                                             colors.active : d.name==hoverApplication.value?.job_id ? 
                                             colors.highlighted : d.owned ?
                                             colors.owned : colors.other)
          .attr('fill', (d: DataFormat,i)=>d.name==activeApplication.value?.job_id ?
                                             colors.active : d.name==hoverApplication.value?.job_id ? 
                                             colors.highlighted : d.owned ?
                                             colors.owned : colors.other)
          .attr('stroke-opacity', (d: DataFormat,i)=>d.name==activeApplication.value?.job_id || d.name==hoverApplication.value?.job_id || d.owned ?
                                             pointOpacity : pointOpacityTransparent)
          .attr("stroke-width", (d: DataFormat,i)=>d.name==hoverApplication.value?.job_id || d.name==activeApplication.value?.job_id?3.0/transform.k:1.5/transform.k);

        scatterpoints
          .selectAll<SVGCircleElement, DataFormat>("circle")
          .filter((d:DataFormat)=>d.owned)
          .raise()

        scatterpoints
          .selectAll<SVGCircleElement, DataFormat>("circle")
          .filter((d:DataFormat)=>d.name==activeApplication.value?.job_id)
          .raise()

        scatterpoints
          .selectAll<SVGCircleElement, DataFormat>("circle")
          .filter((d:DataFormat)=>d.name==hoverApplication.value?.job_id)
          .raise()
      }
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
            .on("click", (e,d)=>{
              if(d.owned){
                store.commit("ear/SET_ACTIVE_APPLICATION", d.metaData)
              }
            })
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
