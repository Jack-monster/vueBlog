<script setup lang="ts">
import JournalIcon from "./JournalIcon.vue"
import { computed, ref, watch } from 'vue'
import { RouteLink, useRoute, useRouteLocale } from 'vuepress/client'
import { onClickOutside } from '@vueuse/core'
import { outlineEntries } from './noteOutline'
import ThemeDropdown from 'vuepress-theme-plume/components/VPLocalNavOutlineDropdown.vue'
import { usePostsPageData, type MenuItem } from 'vuepress-theme-plume/composables'

const props = defineProps<{ headers: MenuItem[], navHeight: number }>()
const locale = useRouteLocale()
const { isPosts } = usePostsPageData()
const route = useRoute()
const panel = ref<HTMLDetailsElement>()
const trigger = ref<HTMLElement>()

const links = computed(() => outlineEntries(props.headers))

function close() {
  if (panel.value) panel.value.open = false
}
function dismiss() {
  if (!panel.value?.open) return
  close()
  trigger.value?.focus()
}
function select(event: MouseEvent, link: string) {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  close()
  document.getElementById(decodeURIComponent(link.slice(1)))?.focus({ preventScroll: true })
}
onClickOutside(panel, close)
watch(() => route.path, close)
</script>

<template>
  <ThemeDropdown v-if="locale !== '/' || !isPosts" v-bind="props" />
  <RouteLink v-if="locale === '/' && isPosts" class="notes-back" to="/blog/"><JournalIcon name="arrow-left" /> 全部笔记</RouteLink>
  <details v-if="locale === '/' && isPosts && links.length" ref="panel" class="note-outline" @keydown.esc.stop="dismiss">
    <summary ref="trigger"><JournalIcon name="list" /> 本文目录 <JournalIcon name="chevron-down" class="outline-chevron" /></summary>
    <nav aria-label="本文目录">
      <a v-for="{ item, depth } in links" :key="item.link" :href="item.link"
        :style="{ paddingInlineStart: (16 + depth * 16) + 'px' }" @click="select($event, item.link)">
        {{ item.title }}
      </a>
    </nav>
  </details>
</template>

<style scoped>
.notes-back { display: inline-flex; align-items: center; gap:6px; min-height: 44px; padding-inline: 16px; color: var(--reading-muted); font-size: 14px; }
.note-outline { margin-inline-start: auto; }
summary {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding-inline: 16px;
  color: var(--reading-brand);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  list-style: none;
}
summary::-webkit-details-marker { display: none; }
details[open] .outline-chevron { rotate:180deg; }
nav {
  position: absolute;
  inset: 100% 0 auto auto;
  width: min(100%, 384px);
  max-height: calc(100dvh - var(--vp-nav-height) - 64px);
  overflow-y: auto;
  overscroll-behavior: contain;
  padding-block: 8px;
  background: var(--reading-paper);
  border: 1px solid var(--vp-c-divider);
  border-radius: 0 0 12px 12px;
  box-shadow: var(--vp-shadow-2);
}
a {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 8px 16px;
  color: var(--reading-ink);
  font-size: 14px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
a:focus-visible { outline-offset: -2px; }
@media (hover: hover) {
  a:hover { background: var(--reading-tint); }
}
</style>
