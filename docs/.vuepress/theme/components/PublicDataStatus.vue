<script setup lang="ts">
import { refreshPublicSite, siteState } from '../data/workspace'
</script>

<template>
  <div v-if="siteState === 'error'" class="data-status" role="status">
    <span>暂时无法连接博客服务。</span>
    <button type="button" @click="refreshPublicSite">重试</button>
  </div>
  <p v-else-if="siteState !== 'ready'" class="data-status" role="status">正在加载内容…</p>
</template>

<style scoped>
.data-status { display:flex; align-items:center; flex-wrap:wrap; gap:10px; margin:16px 0; padding:8px 13px; border-inline-start:3px solid #8d9a78; background:#f0e8d6; color:#5b503b; font-size:14px; }
button { min-height:38px; color:#405a3b; text-decoration:underline; text-underline-offset:3px; }
</style>
