<script setup lang="ts">
import { withBase } from 'vuepress/client'
defineProps<{ name: string }>()
</script>

<template>
  <svg class="journal-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <use :href="withBase('/journal/icons.svg') + '#' + name" />
  </svg>
</template>

<style scoped>
.journal-icon { display:inline-block; width:1.12em; height:1.12em; flex:none; vertical-align:-.16em; fill:none; stroke:currentColor; stroke-width:1.6; stroke-linecap:round; stroke-linejoin:round; }
</style>
