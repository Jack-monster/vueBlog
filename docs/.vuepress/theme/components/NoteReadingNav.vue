<script setup lang="ts">
import JournalIcon from "./JournalIcon.vue"
import { computed } from 'vue'
import { RouteLink, usePageData } from 'vuepress/client'
import { useLocalePostList } from 'vuepress-theme-plume/composables'
import { usePublicSite } from '../data/workspace'
import { noteSeries } from '../data/noteSeries'

const page = usePageData()
const posts = useLocalePostList()
const workspace = usePublicSite()
const projects = computed(() => workspace.value.projects.filter(project => project.notes?.includes(page.value.path)))
const navigation = computed(() => {
  const notes = posts.value.filter(note => note.lang === 'zh-CN' && !note.encrypt)
  const current = notes.find(note => note.path === page.value.path)
  if (!current) return

  const series = noteSeries.find(group => group.paths.includes(current.path))
  const members = series?.paths.flatMap(path => notes.find(note => note.path === path) ?? []) ?? []
  const index = members.findIndex(note => note.path === current.path)
  const previous = members[index - 1]
  const next = members[index + 1]
  const excluded = new Set([current.path, previous?.path, next?.path])
  const related = notes.flatMap(note => {
    if (excluded.has(note.path)) return []
    const shared = current.tags?.find(tag => note.tags?.includes(tag))
    const sameSeries = series?.paths.includes(note.path) ?? false
    if (!sameSeries && !shared) return []
    return [{ note, sameSeries, source: sameSeries ? `同系列 · ${series!.title}` : `同标签 · ${shared}` }]
  }).sort((a, b) => Number(b.sameSeries) - Number(a.sameSeries)
    || b.note.createTime.localeCompare(a.note.createTime)).slice(0, 3)

  return { series, previous, next, related }
})
</script>

<template>
  <div v-if="navigation" id="continue-reading" class="reading-nav">
    <nav v-if="navigation.series" :aria-label="navigation.series.title">
      <h2>系列 · {{ navigation.series.title }}</h2>
      <div class="neighbors">
        <RouteLink v-if="navigation.previous" :to="navigation.previous.path">
          <small><JournalIcon name="arrow-left" /> 上一篇</small>{{ navigation.previous.title }}
        </RouteLink>
        <RouteLink v-if="navigation.next" :to="navigation.next.path">
          <small>下一篇 <JournalIcon name="arrow-right" /></small>{{ navigation.next.title }}
        </RouteLink>
      </div>
    </nav>
    <nav v-if="navigation.related.length" aria-label="相关笔记">
      <h2>相关笔记</h2>
      <RouteLink v-for="{ note, source } in navigation.related" :key="note.path"
        :to="note.path" class="related">{{ note.title }}<small>{{ source }}</small></RouteLink>
    </nav>
    <nav v-if="projects.length" aria-label="相关项目">
      <h2>相关项目</h2>
      <RouteLink v-for="project in projects" :key="project.title" :to="project.docsUrl || '/projects/'" class="related">{{ project.title }} <JournalIcon name="arrow-right" /></RouteLink>
    </nav>
    <RouteLink class="all-notes" to="/blog/"><JournalIcon name="book" /> 浏览全部笔记</RouteLink>
  </div>
</template>

<style scoped>
.reading-nav {
  display: grid;
  gap: 32px;
  margin-block: 48px;
  color: var(--reading-ink);
  scroll-margin-top: 112px;
}
h2 { margin: 0 0 16px; font-size: 20px; font-weight: 600; }
.neighbors { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); gap: 12px; }
a { color: var(--reading-brand); font-size: 16px; line-height: 1.5; overflow-wrap: anywhere; }
.neighbors a {
  display: grid;
  align-content: start;
  gap: 8px;
  padding: 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
}
small { color: var(--reading-muted); font-size: 12px; }
.related {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  min-height: 44px;
  padding-block: 12px;
}
.related + .related { border-top: 1px solid var(--vp-c-divider); }
.related small { flex-shrink: 0; }
.all-notes { display: inline-flex; align-items: center; min-height: 44px; justify-self: start; font-size: 14px; }
@media (hover: hover) { a:hover { text-decoration: underline; } }
@media (max-width: 767px) { .related { flex-direction: column; gap: 4px; } }
</style>
