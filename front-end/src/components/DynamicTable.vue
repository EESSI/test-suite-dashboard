<template>
    <div class="dym-table">
        <table class="table table-bordered table-striped table-sm table-hover hover-cursor">
        <thead>
            <tr>
                <template v-for="(val, col_name) in tableData[0]" :key="col_name">
                    <th scope="col">                        
                        <div>{{ col_name }}</div>
                    </th>
                </template>
            </tr>
        </thead>
        <tbody>
            <template v-for="(rowData, idx) in tableData" :key="idx">
                <tr>
                    <template v-for="(val, col_name) in rowData" :key="col_name + idx">
                      <td>{{ val }}</td>
                    </template>
                </tr>                
            </template>
        </tbody>
        </table>
    </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { JobInfo } from '../store'

export default defineComponent({
  name: 'DynamicTable',
  props: {
    tableData: {
        type: Object as PropType<JobInfo[]>,
        default: new Array<JobInfo>(),
    },
  },
});
</script>

<style scoped lang="scss">

</style>
