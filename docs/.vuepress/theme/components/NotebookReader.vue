<script setup lang="ts">
import JournalIcon from "./JournalIcon.vue"
import { computed, onMounted, ref, watch, nextTick } from 'vue'
import { RouteLink, useRoute } from 'vuepress/client'
import NoteFeedback from './NoteFeedback.vue'
import NoteComments from './NoteComments.vue'
import { useNoteStats } from '../data/useNoteStats'
import { api, ApiError } from '../data/api'
import { notebookPath, usePublicNotes, type Draft, type Media } from '../data/workspace'
import { renderArticle } from '../data/draftMarkdown'
import legacy from '../data/legacyNoteRoutes.json'
import NoteContentTools from './NoteContentTools.vue'

const route = useRoute()
const props = defineProps<{ slug?: string }>()
const body = ref<HTMLElement>()
const contents = ref<{ id:string, title:string }[]>([])
const expanded = ref(false)
const detail = ref<{ note: Draft, media: Media[] }>()
const state = ref<'loading' | 'ready' | 'missing' | 'error'>('loading')
const retry = ref(0)
onMounted(() => watch([() => props.slug || route.query.note, retry], async ([slug], _, onCleanup) => {
  const controller = new AbortController()
  onCleanup(() => controller.abort())
  contents.value = []
  expanded.value = false
  detail.value = undefined
  state.value = 'loading'
  if (typeof slug !== 'string' || !slug) { state.value = 'missing'; return }
  try {
    const result = await api<{ note: Draft, media: Media[] }>('/public/notes/' + encodeURIComponent(slug), { signal:controller.signal })
    if (!controller.signal.aborted) {
      detail.value = result
      state.value = 'ready'
      await nextTick()
      if (!body.value || controller.signal.aborted) return
      document.title = result.note.title + " | Jason’s Blog"
      const headings = [...body.value.querySelectorAll<HTMLElement>('h2')]
      contents.value = headings.map((h,i) => {
        h.id = 'section-' + (i + 1)
        return { id:h.id, title:h.innerText }
      })
      if (route.hash) document.getElementById(route.hash.slice(1))?.scrollIntoView()
    }
  } catch (error) {
    if (!controller.signal.aborted) state.value = error instanceof ApiError && error.status === 404 ? 'missing' : 'error'
  }
}, { immediate:true }))
const note = computed(() => detail.value?.note)
const publications = usePublicNotes()
const path = computed(() => {
  const slug = note.value?.slug
  if (!slug) return ''
  return Object.keys(legacy).find(key => legacy[key as keyof typeof legacy] === slug) ?? notebookPath(slug)
})
const html = computed(() => detail.value ? renderArticle(detail.value.note, detail.value.media) : '')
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
    <header class="reader-title">
      <RouteLink to="/blog/"><JournalIcon name="arrow-left" /> 全部笔记</RouteLink>
      <h1>{{ note?.title || (state==='loading'?'正在翻开笔记…':'笔记暂不可读') }}</h1>
      <p v-if="note"><time :datetime="note.date">{{ note.date }}</time><span v-if="note.series"> · {{ note.series }}</span><span v-if="reads !== null"> · 阅读 {{ reads }}</span></p>
      <p v-else-if="state === 'loading'" role="status">正在加载笔记…</p>
      <p v-else-if="state === 'error'" role="status">暂时无法连接博客服务。<button type="button" @click="retry++">重试</button></p>
      <p v-else>这篇笔记当前没有已公开的版本。</p>
    </header>
    <details v-if="contents.length" class="toc" :open="expanded" @toggle="expanded=($event.target as HTMLDetailsElement).open">
      <summary><JournalIcon name="list" /> 文章目录 <small>{{ contents.length }} 节</small><JournalIcon name="chevron-down" /></summary>
      <a v-for="h in contents" :key="h.id" :href="'#'+h.id">{{ h.title }}</a>
    </details>
    <article v-if="note" :key="note.slug" class="vp-doc">
      <div ref="body" v-html="html"></div>
      <NoteContentTools />
    </article>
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
.notebook-reader { max-width:790px; --reading-ink:var(--journal-ink); --reading-brand:var(--journal-green); --reading-muted:var(--journal-muted); --reading-tint:#eeefde; }
.reader-title { border-bottom:1px solid var(--journal-edge); padding:0 0 24px; }
.reader-title a,.related a { color:var(--pine); font-size:15px; }
.reader-title h1 { font:600 clamp(26px,3.5vw,39px)/1.42 var(--serif); margin:18px 0 12px; text-wrap:balance; }
.reader-title p { font-size:14px; color:#716a59; margin:0; }
.reader-title button { text-decoration:underline; color:var(--pine); }
.toc { margin-top:22px; padding:12px 18px; background:#f5f1e4; border-left:4px solid #869b71; border-radius:3px 9px 9px 3px; }
summary { display:flex; align-items:center; gap:9px; cursor:pointer; }
summary svg:last-child { margin-left:auto; }
.toc[open] summary svg:last-child { transform:rotate(180deg); }
.toc a,.related a { display:block; padding-block:7px; }
.toc a { font-size:14px; color:#515d42; }
.toc a:hover,.related a:hover { text-decoration:underline; }
article,.related { margin-top:24px; }
article { color:#393f37; font-size:17px; }
article :deep(:is(p,li)) { line-height:1.95; }
article :deep(:is(h1,h2,h3)) { font-family:var(--serif); line-height:1.5; }
article :deep(h2) { margin:1.8em 0 .7em; border-top:none; }
article :deep(blockquote) { border-left:3px solid #8d9a70; padding:12px 20px; background:#edf0e5; }
article :deep(img) { max-width:100%; height:auto; }
article :deep(table) { display:block; overflow-x:auto; }
article :deep(.code-leaf) { position:relative; }
article :deep(pre) { overflow:auto; padding:44px 18px 18px; background:#28352f; color:#f5f0df; border-radius:9px; font-size:14px; }
article :deep(pre code) { color:inherit; background:none; font-size:inherit; line-height:1.75; }
article :deep(.note-code-copy) { position:absolute; top:5px; right:8px; padding:5px 9px; color:#dce3cb; font-size:13px; }
article :deep(.note-image-message) { color:#83583b; font-size:14px; }
@media(max-width:640px) { article { font-size:16px; } }
</style>
