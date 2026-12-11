<script setup lang="ts">
import { useElementSize, usePreferredReducedMotion, useWindowScroll, useWindowSize } from '@vueuse/core'
import { computed, onMounted, shallowRef } from 'vue'
import { usePageData, useRouteLocale } from 'vuepress/client'
import ThemeBackToTop from 'vuepress-theme-plume/components/VPBackToTop.vue'
import JournalIcon from './JournalIcon.vue'

const locale = useRouteLocale()
const page = usePageData()
const documentBody = shallowRef<HTMLElement>()
const { height: contentHeight } = useElementSize(documentBody)
const { height: viewportHeight } = useWindowSize()
const { y } = useWindowScroll()
const reducedMotion = usePreferredReducedMotion()

const distance = computed(() => Math.max(0, contentHeight.value - viewportHeight.value))
const progress = computed(() => distance.value > 0 ? Math.round(Math.min(1, Math.max(0, y.value / distance.value)) * 100) : 0)
const show = computed(() => {
  const { backToTop, pageLayout, config } = page.value.frontmatter
  return locale.value === '/' && backToTop !== false &&
    !(pageLayout === 'home' && Array.isArray(config) && config.length <= 1) &&
    distance.value > 0 && y.value > Math.min(140, distance.value / 2)
})

onMounted(() => { documentBody.value = document.body })
function goTop(event: MouseEvent) {
  if (event.detail === 0) {
    const content = document.getElementById('VPContent')
    if (content) {
      if (!content.hasAttribute('tabindex')) content.tabIndex = -1
      content.focus({ preventScroll:true })
    }
  }
  window.scrollTo({ top:0, behavior:reducedMotion.value === 'reduce' ? 'instant' : 'smooth' })
}
</script>

<template>
  <ThemeBackToTop v-if="locale !== '/'" />
  <Transition v-else name="stamp">
    <button v-if="show" type="button" class="reading-stamp" :aria-label="'返回顶部，已浏览 ' + progress + '%'" title="返回顶部" @click="goTop">
      <svg class="progress-ring" viewBox="0 0 52 52" aria-hidden="true">
        <circle class="track" cx="26" cy="26" r="23" />
        <circle class="ink" cx="26" cy="26" r="23" pathLength="100" :stroke-dasharray="progress + ' 100'" />
      </svg>
      <JournalIcon name="arrow-up" />
      <span aria-hidden="true">{{ progress }}%</span>
    </button>
  </Transition>
</template>

<style scoped>
.reading-stamp {
  position:fixed; right:max(18px,env(safe-area-inset-right)); bottom:calc(24px + env(safe-area-inset-bottom));
  z-index:var(--vp-z-index-back-to-top); display:grid; place-content:center; justify-items:center; gap:2px;
  width:52px; height:52px; color:#465b40; background:radial-gradient(circle at 32% 20%,#fffdf4,#f0e5ce);
  border:1px solid #b7a37d; border-radius:50%; box-shadow:0 3px #b9a581,0 8px 12px -6px #4c3c29a0;
  cursor:pointer;
}
.reading-stamp .journal-icon { width:17px; height:17px; }
.reading-stamp span { font:600 10px/1 ui-monospace,monospace; font-variant-numeric:tabular-nums; }
.reading-stamp:focus-visible { outline:2px solid #5f7651; outline-offset:4px; }
.reading-stamp:hover { background:#fff8e7; }
.reading-stamp:active { box-shadow:0 1px #b9a581; translate:0 2px; }
.progress-ring { position:absolute; inset:0; width:100%; height:100%; fill:none; stroke-width:1.8; pointer-events:none; }
.track { stroke:#ded1b6; }
.ink { stroke:#697e54; stroke-width:2.5; stroke-linecap:round; transform:rotate(-90deg); transform-origin:center; }
@media(prefers-reduced-motion:no-preference) {
  .stamp-enter-active,.stamp-leave-active { transition:opacity .18s ease-out,transform .18s ease-out; }
  .stamp-enter-from,.stamp-leave-to { opacity:0; transform:translateY(5px) scale(.96); }
}
@media(max-width:600px) { .reading-stamp { right:max(12px,env(safe-area-inset-right)); bottom:calc(15px + env(safe-area-inset-bottom)); width:46px; height:46px; } }
@media print { .reading-stamp { display:none; } }
</style>
