<script setup lang="ts">
import { computed, nextTick, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { useRouteLocale } from 'vuepress/client'
import ThemeOutline from 'vuepress-theme-plume/components/VPDocAsideOutline.vue'
import { useHeaders, usePostsPageData } from 'vuepress-theme-plume/composables'
import { outlineEntries } from './noteOutline'

const locale = useRouteLocale()
const { isPosts } = usePostsPageData()
const headers = useHeaders()
const links = computed(() => outlineEntries(headers.value))
const nav = ref<HTMLElement>()
const active = ref('')
let frame = 0

function locate() {
  frame = 0
  if (!nav.value?.offsetWidth) return
  const navHeight = document.querySelector('.vp-navbar')?.getBoundingClientRect().height ?? 64
  // 留出标题落位时的滚动间距，避免点击子标题后仍选中上一节。
  const threshold = navHeight + 32
  const section = links.value.findLast(({ item }) => item.element.getBoundingClientRect().top <= threshold)
  active.value = section?.item.link ?? ''
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(locate)
}

onMounted(() => {
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  schedule()
})
watch(links, () => nextTick(schedule))
onBeforeUnmount(() => {
  window.removeEventListener('scroll', schedule)
  window.removeEventListener('resize', schedule)
  cancelAnimationFrame(frame)
})
function printPage() { window.print() }
</script>

<template>
  <ThemeOutline v-if="locale !== '/' || !isPosts" />
  <nav v-else-if="links.length" ref="nav" aria-label="本文目录" class="note-aside-outline">
    <header>本文目录 <button aria-label="打印本文" title="打印本文" @click="printPage"><span class="vpi-print" /></button></header>
    <a v-for="{ item, depth } in links" :key="item.link" :href="item.link"
      :aria-current="active === item.link ? 'location' : undefined"
      :style="{ paddingInlineStart: (12 + depth * 12) + 'px' }"
      @click="item.element.focus({ preventScroll: true })">{{ item.title }}</a>
  </nav>
</template>

<style scoped>
header { display: flex; align-items: center; justify-content: space-between; font-size: 14px; font-weight: 600; }
button { display: grid; place-items: center; width: 44px; height: 44px; color: var(--reading-muted); }
a {
  position: relative;
  display: block;
  padding-block: 8px;
  color: var(--reading-muted);
  font-size: 14px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
a[aria-current] { color: var(--reading-brand); font-weight: 600; }
a[aria-current]::before {
  position: absolute;
  inset: 10px auto auto 0;
  width: 2px;
  height: 16px;
  background: var(--reading-focus);
  content: "";
}
@media (hover: hover) {
  a:hover { color: var(--reading-brand); }
}
</style>
