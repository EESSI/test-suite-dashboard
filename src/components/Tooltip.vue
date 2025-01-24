<template>
  <div class="card applicationtooltip shadow p-2 align-items-start flex-column" :style="{ 'transform': tooltipTransform }">
    <strong class="align-self-center"> {{ title }} </strong>
    <div class="d-flex justify-toolTipData-between align-items-start flex-row">
      <div class="d-flex align-items-start flex-column mr-1">
        <strong :class="[content.indent ? 'pl-2' : 'pl-0']" v-for="(content, attribute) in toolTipData?toolTipData:{}" :key="`${attribute}-st`">{{ attribute }}</strong>
      </div>
      <div class="d-flex align-items-start flex-column">
        <div v-for="(content, attribute) in toolTipData?toolTipData:{}" :key="attribute">{{ content.text }}</div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType, computed } from 'vue';
import { useStore } from 'vuex'

interface ToolTipData {
  [key:string]:string | number,
}

export default defineComponent({
  name: 'Tooltip',
  props: {
    title: {
      type: String,
      default: 'Tooltip'
    },
    toolTipData: {
        type: Object as PropType<ToolTipData>,
        default: undefined,
    },
    position: {
      type: Array,
      default: ()=>[Number.MAX_VALUE,Number.MAX_VALUE] as Array<number>
    }
  },
  setup(props){
    const store = useStore()

    const tooltipTransform = computed(() => {
      let transform = 'translate(0px,0px)'
      let pos = props.position
      if(pos){
        transform = `translate(${pos[0]}px,${pos[1]}px)`
      }
      return transform
    })

    return {tooltipTransform }
  }
});
</script>

<style lang="scss">
.applicationtooltip {
  position:absolute!important;
  top:0;
  left:0;
  z-index: 999;
  font-size: 0.8rem;
}
</style>