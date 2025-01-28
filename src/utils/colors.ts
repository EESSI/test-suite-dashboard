import * as d3 from "d3";
const colors = d3.schemeCategory10.slice(1)
colors.splice(1,2)
export default {active: '#31a354', 
                highlighted:'#3182bd', 
                CPU:colors[0], 
                GPU:colors[1], 
                other:'grey', 
                erroneous: "#F0A251"}