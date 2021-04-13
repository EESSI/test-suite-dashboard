<template>
    <div class="dym-table">
        <table class="table table-bordered table-striped table-sm table-hover hover-cursor">
        <thead>
            <tr>
                <template v-for="(val, col_name) in tableData" :key="col_name">
                    <th scope="col">                        
                        <div>{{ col_name }}</div>
                    </th>
                </template>
            </tr>
        </thead>
        <tbody>
            <template v-for="(vals, idx) in Object.values(tableData)[0]" :key="idx">
                <tr>
                    <template v-for="(column, col_name) in tableData" :key="col_name + idx">
                      <td>{{ column[idx] }}</td>
                    </template>
                </tr>                
            </template>
        </tbody>
        </table>
    </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

interface TableData {
    [column_name: string]: number[];
}

export default defineComponent({
  name: 'DynamicTable',
  props: {
    tableData: Object as () => TableData,
  },
});
</script>

<style scoped lang="scss">

</style>
