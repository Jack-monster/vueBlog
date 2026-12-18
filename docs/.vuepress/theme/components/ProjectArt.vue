<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ProjectItem } from '../data/home'

const props = defineProps<{ project:ProjectItem }>()
const failed = ref('')
const cover = computed(() => {
  const url = props.project.coverUrl
  if (url && url !== failed.value && /^(https?:\/\/|\/(?!\/))/i.test(url)) return url
})
// 使用项目特征匹配封面，调整项目顺序或筛选时保留原来的配图。
const picture = computed(() => {
  const { title, docsUrl, tags } = props.project
  if (docsUrl === '/projects/hc089ddg/' || title.includes('失物招领')) return 'campus'
  if (title.includes('EasyJava') || title.includes('代码生成器')) return 'typewriter'
  if (tags.includes('VuePress') || title.includes('Blog')) return 'journal'
  return 'desk'
})
</script>
<template>
  <div class="project-art" :class="picture" aria-hidden="true">
    <img v-if="cover" :key="cover" :src="cover" alt="" loading="lazy" @error="failed = cover || ''">
  </div>
</template>
<style scoped>
.project-art { width:100%; aspect-ratio:2.12; background:url('/journal/covers.webp') center .7%/100% auto no-repeat; }
.project-art:has(img) { background:none; }
.project-art img { width:100%; height:100%; aspect-ratio:2.12; object-fit:cover; border-radius:inherit; }
.typewriter { background-position:center 50%; }
.journal { background-position:center 99.3%; }
.desk { background:url('/window-journal.webp') center/cover; }
</style>
