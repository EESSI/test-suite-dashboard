<template>
  <div class="card jobtooltip shadow p-2 align-items-start flex-column" :style="{ 'transform': tooltipTransform }">
    <strong class="align-self-center"> {{ title }} </strong>
    <div class="d-flex justify-content-between align-items-start flex-row">
      <div class="d-flex align-items-start flex-column mr-1">
        <strong v-for="attribute in attributes" :key="attribute">{{ attribute }}</strong>
      </div>
      <div class="d-flex align-items-start flex-column">
        <div v-for="val in values" :key="val">{{ val }}</div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType, computed } from 'vue';
import { useStore } from 'vuex'
import numeral from 'numeral'

interface ContentFormat {
  [key:string]:string | number,
}

export default defineComponent({
  name: 'Tooltip',
  props: {
    title: {
      type: String,
      default: 'Tooltip'
    },
    content: {
        type: Object as PropType<ContentFormat>,
        default: undefined,
    },
    position: {
      type: Array,
      default: ()=>[Number.MAX_VALUE,Number.MAX_VALUE] as Array<number>
    }
  },
  setup(props){
    const store = useStore()

    const attributes = computed(() => {
      let attrs = []
      if(props.content){
        attrs = Object.keys(props.content)
      }
      return attrs
    })

    const values = computed(() => {
      let vals = []
      if(props.content){
        vals = Object.values(props.content).map(v=>{
          return typeof v == 'number' ? numeral(v).format('0.[000]') : v;
        })
      }
      return vals
    })

    const tooltipTransform = computed(() => {
      let transform = 'translate(0px,0px)'
      let pos = props.position
      if(pos){
        transform = `translate(${pos[0]}px,${pos[1]}px)`
      }
      return transform
    })

    return { attributes, values, tooltipTransform }
  }
});
</script>

<style lang="scss">
.jobtooltip {
  position:absolute!important;
  top:0;
  left:0;
  z-index: 999;
  font-size: 0.8rem;
}
</style>