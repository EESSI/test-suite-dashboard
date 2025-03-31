<template>
  <div ref="root" class="card applicationtooltip shadow p-2 align-items-start flex-column" :style="{ 'transform': tooltipTransform }">
    <strong class="align-self-center"> {{ title }} </strong>
    <div class="d-flex justify-toolTipData-between align-items-start flex-row">
      <div class="d-flex align-items-start flex-column me-1">
        <strong :class="[content.indent ? 'ps-2' : 'ps-0']" v-for="(content, attribute) in toolTipData?toolTipData:{}" :key="`${attribute}-st`">{{ attribute }}</strong>
      </div>
      <div class="d-flex align-items-start flex-column">
        <div v-for="(content, attribute) in toolTipData?toolTipData:{}" :key="attribute">{{ content.text }}</div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType, computed, ref } from 'vue';
import { useStore } from 'vuex'

interface ToolTipData {
  [key:string]:{'text':string | number, 'indent':number},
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

    const root = ref<HTMLDivElement>(null)

    const tooltipTransform = computed(() => {
      let transform = 'translate(0px,0px)'
      let pos = props.position as Array<number>
      if(root.value){
        let height = root.value.offsetHeight
        let screenHeight = window.innerHeight
        let outsideScreen = pos[1] + height > screenHeight
        let heightOutside = pos[1] + height - screenHeight
        if(pos){
          if(!outsideScreen){
            transform = `translate(${pos[0] + 10}px,${pos[1]}px)`
          }
          else {
            transform = `translate(${pos[0] + 10}px,${pos[1] - heightOutside }px)`
          }
        }
      }
      
      return transform
    })

    return {tooltipTransform, root }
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