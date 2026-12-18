<script setup lang="ts">
import JournalIcon from './JournalIcon.vue'
import { refreshPublicSite, siteState } from '../data/workspace'
</script>
<template>
  <div v-if="siteState!=='ready'" class="data-status" role="status">
    <img src="/workspace/blank-page.svg" alt="" width="72" height="52">
    <template v-if="siteState==='error'">
      <span>暂时无法连接博客服务。</span>
      <button type="button" @click="refreshPublicSite"><JournalIcon name="refresh" /> 重试</button>
    </template>
    <span v-else>正在加载内容…</span>
  </div>
</template>
<style scoped>
.data-status { display:flex; justify-content:center; align-items:center; flex-wrap:wrap; gap:12px; margin:24px 0; padding:22px 12px; border-block:1px dashed #d9d0b8; color:#675e48; font-size:15px; }
button { border-radius:6px; box-shadow:0 2px #babf9d; padding:8px 14px; color:#405a3b; background:#e4ead4; }
button:active { transform:translateY(2px); box-shadow:none; }
</style>
