<script setup lang="ts">
import JournalIcon from "./JournalIcon.vue"
import { computed, onMounted, ref, watch } from 'vue'
import { RouteLink, useRoute } from 'vuepress/client'
import NoteFeedback from './NoteFeedback.vue'
import NoteComments from './NoteComments.vue'
import { useNoteStats } from '../data/useNoteStats'
import { api, ApiError } from '../data/api'
import { notebookPath, usePublicNotes, type Draft, type Media } from '../data/workspace'
import { renderDraft } from '../data/draftMarkdown'
const route = useRoute()
const detail = ref<{ note: Draft, media: Media[] }>()
const state = ref<'loading' | 'ready' | 'missing' | 'error'>('loading')
const retry = ref(0)
onMounted(() => watch([() => route.query.note, retry], async ([slug], _, onCleanup) => {
  const controller = new AbortController()
  onCleanup(() => controller.abort())
  detail.value = undefined
  state.value = 'loading'
  if (typeof slug !== 'string' || !slug) { state.value = 'missing'; return }
  try {
    const result = await api<{ note: Draft, media: Media[] }>('/public/notes/' + encodeURIComponent(slug), { signal:controller.signal })
    if (!controller.signal.aborted) {
      detail.value = result
      state.value = 'ready'
    }
  } catch (error) {
    if (!controller.signal.aborted) state.value = error instanceof ApiError && error.status === 404 ? 'missing' : 'error'
  }
}, { immediate:true }))
const note = computed(() => detail.value?.note)
const publications = usePublicNotes()
const path = computed(() => note.value ? notebookPath(note.value.slug) : '')
const { reads, likes, liked, pending, message, toggle } = useNoteStats(path)
const related = computed(() => {
  const current = publications.value.find(item => item.path === path.value)
  if (!current) return []
  return publications.value.filter(item => item.path !== current.path &&
    ((current.series && item.series === current.series) || current.tags.some(tag => item.tags.includes(tag)))).slice(0, 3)
})
</script>
<template>
  <main id="VPContent" class="journal-page journal-shell notebook-reader">
    <header class="journal-cover">
      <RouteLink to="/blog/"><JournalIcon name="arrow-left" /> 全部笔记</RouteLink>
      <h1>{{ note?.title || '笔记暂不可读' }}</h1>
      <p v-if="note"><time :datetime="note.date">{{ note.date }}</time><span v-if="note.series"> · {{ note.series }}</span><span v-if="reads !== null"> · 阅读 {{ reads }}</span></p>
      <p v-else-if="state === 'loading'" role="status">正在加载笔记…</p>
      <p v-else-if="state === 'error'" role="status">暂时无法连接博客服务。<button type="button" @click="retry++">重试</button></p>
      <p v-else>这篇笔记当前没有已公开的版本。</p>
    </header>
    <article v-if="note" class="journal-sheet vp-doc" v-html="renderDraft(note.body, detail?.media ?? [])"></article>
    <template v-if="note">
      <NoteFeedback :liked="liked" :likes="likes" :busy="pending" :message="message" @toggle="toggle" />
      <nav v-if="related.length" class="journal-sheet related" aria-label="相关笔记">
        <h2>相关笔记</h2>
        <RouteLink v-for="item in related" :key="item.path" :to="item.path">{{ item.title }} <JournalIcon name="arrow-right" /></RouteLink>
      </nav>
      <NoteComments :key="note.slug" :slug="note.slug" />
    </template>
  </main>
</template>
<style scoped>
h1 { margin-top:12px; }
article,.related { margin-top:24px; }
.related a { display:block; padding-block:8px; }
article :deep(pre) { overflow:auto; padding:12px; background:var(--journal-wash); }
.notebook-reader { --reading-ink:var(--journal-ink); --reading-brand:var(--journal-green); --reading-muted:var(--journal-muted); --reading-tint:var(--journal-wash); }
</style>
