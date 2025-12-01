<template>
    <div class="d-flex flex-column align-items-center">
        <div class="d-flex flex-column" v-for="update in updates">
            <div><b>Updates for {{ prettyPrintDate(new Date(update.date)) }}:</b></div>
            <ul>
                <li v-for="change in update.changes">{{ change }}</li>
            </ul>
        </div>
        <div class="alert alert-info" role="alert">{{endnote}}</div>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import logs from "../../EARChangeLog.json";

interface LogEntry {
    date: string,
    changes: Array<string>,
}

const updates = ref<Array<LogEntry>>([])
const endnote = ref<string>('Lorum ipsum')

updates.value = logs.log
endnote.value = logs.endnote

function prettyPrintDate(date){
    return date.toLocaleDateString(undefined, {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
    })
}

</script>