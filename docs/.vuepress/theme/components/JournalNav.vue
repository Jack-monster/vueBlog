<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouteLink, useRoute, useRouter } from 'vuepress/client'
import { navigation } from '../../navbar'
import { publicSite as site, refreshPublicSite, siteState } from '../data/workspace'
import JournalIcon from './JournalIcon.vue'
import PublicDataStatus from './PublicDataStatus.vue'

const route = useRoute()
const router = useRouter()
const menu = ref(false)
const dialog = ref<HTMLDialogElement>()
const input = ref<HTMLInputElement>()
const query = ref('')
const active = ref(0)
const items = computed(() => {
  const q = query.value.trim().toLowerCase()
  return site.value.notes.filter(n => [n.title, n.series, n.summary, ...n.tags].join(' ').toLowerCase().includes(q)).slice(0, 8)
})
const current = computed(() => {
  if (/^\/(blog|notebook|SpringAI)\//.test(route.path)) return '/blog/'
  return navigation.find(n => n.path !== '/' && route.path.startsWith(n.path))?.path ?? route.path
})
watch(() => route.fullPath, () => { menu.value = false; dialog.value?.close() })
watch(query, () => { active.value = 0 })
function search() {
  if (siteState.value !== 'ready') void refreshPublicSite()
  menu.value = false
  query.value = ''
  active.value = 0
  if (!dialog.value?.open) dialog.value?.showModal()
  input.value?.focus()
}
function move(step: number) {
  const n = items.value.length
  if (!n) return
  active.value = (active.value + step + n) % n
  nextTick(() => dialog.value?.querySelector('.selected')?.scrollIntoView({ block: 'nearest' }))
}
function openResult(event: KeyboardEvent) {
  if (event.isComposing || !items.value[active.value]) return
  dialog.value?.close()
  router.push(items.value[active.value].path)
}
function shortcut(event: KeyboardEvent) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    search()
  }
  if (event.key === 'Escape') menu.value = false
}
onMounted(() => window.addEventListener('keydown', shortcut))
onUnmounted(() => window.removeEventListener('keydown', shortcut))
</script>

<template>
  <header class="site-bar">
    <div class="bar-inner">
      <RouteLink to="/" class="wordmark"><img :src="site.profile.avatar" width="44" height="44" alt="">Jason’s Blog</RouteLink>
      <nav aria-label="主导航" :class="{ expanded:menu }" id="journal-links">
        <RouteLink v-for="link in navigation" :key="link.path" :to="link.path" :class="{ chosen:current === link.path }" @click="menu=false">
          <JournalIcon :name="link.icon" />{{ link.label }}
        </RouteLink>
      </nav>
      <div class="utilities">
        <button class="search" type="button" aria-label="搜索笔记" @click="search"><JournalIcon name="search" /><span>搜索笔记</span><kbd>⌘ K</kbd></button>
        <a :href="site.profile.github" class="github" aria-label="GitHub" target="_blank" rel="noopener"><JournalIcon name="github" /></a>
        <button class="menu" aria-label="切换导航" aria-controls="journal-links" :aria-expanded="menu" @click="menu=!menu"><JournalIcon :name="menu?'close':'menu'" /></button>
      </div>
    </div>
    <button v-if="menu" class="dismiss" aria-label="关闭导航" @click="menu=false"></button>
    <dialog ref="dialog" aria-label="搜索笔记" @click.self="dialog?.close()">
      <div class="search-paper">
        <div class="question">
          <JournalIcon name="search" />
          <input ref="input" v-model="query" aria-label="搜索标题、标签和摘要" placeholder="搜索标题、标签和摘要" @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)" @keydown.enter="openResult">
          <button aria-label="关闭搜索" @click="dialog?.close()"><JournalIcon name="close" /></button>
        </div>
        <PublicDataStatus />
        <p v-if="siteState==='ready'">{{ !items.length ? '没有找到匹配的笔记' : query.trim() ? '搜索结果' : '最近发布' }}</p>
        <div class="results">
          <RouteLink v-for="(note,i) in items" :key="note.path" :to="note.path" :class="{ selected:active===i }" @pointermove="active=i" @click="dialog?.close()">
            <JournalIcon name="file" /> {{ note.title }} <JournalIcon name="arrow-up-right" />
          </RouteLink>
        </div>
      </div>
    </dialog>
  </header>
</template>

<style scoped>
.site-bar { position:sticky; top:0; z-index:50; background:var(--page); border-bottom:1px solid #72654a22; }
.bar-inner,.wordmark,nav,nav a,.utilities,.utilities>* ,.question,.results a { display:flex; align-items:center; }
.bar-inner { width:var(--frame); margin:auto; height:76px; justify-content:space-between; }
.wordmark { gap:11px; font:bold 25px Georgia,serif; letter-spacing:-1px; color:#2d392f; }
.wordmark img { width:43px; height:43px; border-radius:50%; box-shadow:0 0 0 1px #a7957259; object-fit:cover; }
nav { gap:clamp(18px,3vw,44px); }
nav a { position:relative; gap:7px; color:#47493c; min-height:42px; font-size:16px; font-weight:500; }
nav a:after { content:''; position:absolute; bottom:1px; height:5px; left:-2px; right:-2px; background:#73916d; clip-path:polygon(0 50%,40% 0,100% 32%,93% 70%,42% 64%,6% 100%); scale:0 1; transition:scale .25s; }
nav .chosen,nav a:hover { color:#386346; }
nav .chosen:after,nav a:hover:after { scale:1; }
.utilities { gap:19px; }
.search { gap:9px; background:#f5f3ea; border:1px solid #dedaca; border-radius:22px; padding:7px 10px 7px 13px; color:#686c5f; font-size:14px; }
.search:hover { border-color:#86977d; }
.search svg { font-size:17px; }
kbd { padding:1px 5px; border:1px solid #d8d5c6; border-radius:5px; font:12px/1.6 system-ui; }
.github,.utilities .menu { font-size:20px; min-height:40px; justify-content:center; }
.utilities .menu,.dismiss { display:none; }
dialog { width:min(570px,92vw); max-height:80dvh; margin:12vh auto auto; color:var(--vp-c-text-1); border:0; padding:0; border-radius:14px; background:#fffdf6; box-shadow:0 18px 70px #211f1240; }
dialog::backdrop { background:#2e382e55; }
.search-paper { padding:14px 18px 20px; }
.question { gap:10px; font-size:19px; padding:0 6px 9px; border-bottom:1px solid #dcd6c2; }
.question input { min-width:0; flex:1; height:42px; font-size:16px; outline:0; }
.question button { padding:8px; }
.search-paper p { font-size:13px; margin:15px 7px 7px; color:#766e5f; }
.results a { justify-content:space-between; gap:12px; padding:12px 9px; border-radius:7px; font-size:15px; }
.results a svg:last-child { margin-left:auto; }
.selected { color:#385940; background:#edf0df; }
@media(max-width:930px) {
  .search span,kbd { display:none; }
  .search { padding:9px; }
}
@media(max-width:730px) {
  .bar-inner { height:62px; }
  .wordmark { font-size:21px; gap:8px; }
  .wordmark img { width:36px; height:36px; }
  nav { display:none; position:absolute; top:100%; left:0; width:100%; padding:16px 6%; background:var(--page); border-block:1px solid #ddd8c8; box-shadow:0 8px 20px #4e443014; }
  nav.expanded { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
  nav a { justify-self:center; }
  .utilities { gap:13px; }
  .utilities .menu,.dismiss { display:block; }
  .dismiss { position:fixed; inset:0; z-index:-1; background:#38392d2e; top:63px; }
}
</style>
