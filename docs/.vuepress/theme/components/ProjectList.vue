<script setup lang="ts">
import JournalIcon from "./JournalIcon.vue"
import PublicDataStatus from './PublicDataStatus.vue'
import { computed, ref } from 'vue'
import { RouteLink } from 'vuepress/client'
import { usePublicNotes, usePublicSite } from '../data/workspace'
import { vReveal } from '../home/reveal'

defineProps<{ featured?: boolean }>()
const workspace = usePublicSite()
const notes = usePublicNotes()
const noteTitles = computed(() => new Map(notes.value.map(note => [note.path, note.title])))
const projects = computed(() => workspace.value.projects)
const selected = ref(false)
const openTitle = ref('')
function toggle(title: string) { openTitle.value = openTitle.value === title ? '' : title }
</script>
<template>
  <component :is="featured ? 'div' : 'main'" :id="featured ? undefined : 'VPContent'" :class="{ 'journal-page journal-shell': !featured }">
    <header v-if="!featured" class="journal-cover project-cover">
      <h1>项目档案</h1>
      <div class="project-tabs" aria-label="筛选项目">
        <button class="journal-button" type="button" :aria-pressed="!selected" @click="selected = false"><JournalIcon name="folder" /> 全部项目</button>
        <button class="journal-button" type="button" :aria-pressed="selected" @click="selected = true"><JournalIcon name="tag" /> 精选项目</button>
      </div>
    </header>
    <PublicDataStatus v-if="!featured" />
    <div class="project-list">
    <article v-for="(item, index) in projects.filter(p => !(featured || selected) || p.featured)" :key="item.title" v-reveal :style="{ '--step': index }" :class="{ open: openTitle === item.title }">
      <div class="folder-tab">{{ item.tags[0] }}</div>
      <div class="folder-body">
        <div class="file-card">
          <h3>{{ item.title }}</h3>
          <p>{{ item.description }}</p>
          <strong class="outcome">{{ item.highlights[0] }}</strong>
          <div v-if="openTitle === item.title" class="file-details">
            <ul aria-label="项目成果"><li v-for="line in item.highlights.slice(1)" :key="line">{{ line }}</li></ul>
            <small>{{ item.tags.join(' · ') }}</small>
            <ul v-if="item.notes?.some(path => noteTitles.has(path))" aria-label="项目相关笔记">
              <li v-for="path in item.notes.filter(path => noteTitles.has(path))" :key="path"><RouteLink :to="path">{{ noteTitles.get(path) }} <JournalIcon name="arrow-right" /></RouteLink></li>
            </ul>
          </div>
        </div>
        <div class="pocket">
          <button type="button" :aria-expanded="openTitle === item.title" @click="toggle(item.title)">
            <JournalIcon name="project-card" />{{ openTitle === item.title ? '收起项目卡' : '抽出项目卡' }}
          </button>
          <RouteLink v-if="item.docsUrl" :to="item.docsUrl"><JournalIcon name="file" /> 项目文档</RouteLink>
          <a v-if="item.sourceUrl" :href="item.sourceUrl"><JournalIcon name="code" /> 源码</a>
        </div>
      </div>
    </article>
    </div>
  </component>
</template>
<style scoped>
.project-cover { margin-bottom:24px; }
.project-tabs { display:flex; flex-wrap:wrap; gap:10px; margin-top:15px; }
.project-tabs button[aria-pressed="false"] { background:#fffaf0; }
.project-list { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr)); gap:24px; align-items:start; }
article { --folder:#d4d7bb; --edge:#adb192; position:relative; margin-top:24px; border:1px solid var(--edge); border-radius:0 6px 5px 5px; background:var(--folder); box-shadow:0 3px 0 -1px var(--edge),1px 7px 10px -6px #6b5b4166; }
article:nth-child(even) { --folder:#e6cdae; --edge:#c4a784; }
.folder-tab { position:absolute; bottom:100%; left:-1px; height:24px; min-width:96px; padding:4px 18px; border:1px solid var(--edge); border-bottom:0; border-radius:5px 13px 0 0; background:var(--folder); font:italic 14px Georgia,serif; color:#554c39; }
.folder-body { padding:13px 10px 0; }
.file-card { margin:0 3px -12px; padding:16px 17px 27px; border:1px solid #cfc5ac; background:#fffaf0; box-shadow:0 -3px 0 -1px #eee5d1,0 -4px 0 -1px #bfbaa4,0 1px 4px #705f422b; transform-origin:bottom left; }
article h3 { margin:0; color:#35392e; font:600 21px/1.45 Georgia,"Songti SC",serif; }
article p { margin:8px 0 0; font-size:14px; line-height:1.8; color:#605b4d; }
.outcome { display:block; margin-top:9px; color:#5a5139; font-size:14px; }
.file-details { padding-top:8px; }
.file-details ul { padding-left:1.2em; margin:5px 0 12px; color:#554b37; font-size:14px; list-style:disc; }
.file-details small { display:block; border-top:1px dashed #ccc1a8; padding-top:8px; color:#736749; }
.pocket { position:relative; display:flex; align-items:center; flex-wrap:wrap; gap:4px 16px; margin:0 -11px -1px; padding:6px 16px; border:1px solid var(--edge); border-top-color:color-mix(in srgb,var(--edge),white 25%); border-radius:4px 4px 5px 5px; background:linear-gradient(#fff5,#fff0 35%),var(--folder); box-shadow:0 -2px 4px #6f604522,inset 0 1px #fff7,inset 0 -3px #78694d15; }
.pocket button,.pocket a { display:inline-flex; align-items:center; gap:8px; min-height:44px; font:15px "Kaiti SC",KaiTi,serif; color:#57482e; }
.pocket button { margin-right:auto; }
.pocket .journal-icon { color:#6f633f; }
@media(prefers-reduced-motion:no-preference) {
  .file-card { transition:transform .3s ease; }
  article:focus-within .file-card,article:hover .file-card { transform:translateY(-3px) rotate(-.4deg); }
  article.open .file-card { transform:translateY(-7px); }
  .file-details { animation:extract .4s ease-out; }
}
@media screen and (prefers-reduced-motion:no-preference) {
  article[data-reveal="waiting"] { opacity:0; }
  article[data-reveal="shown"] { animation:place-folder .45s ease-out calc(var(--step) * 120ms) backwards; }
  article[data-reveal="shown"] .file-card { animation:file-in .52s cubic-bezier(.2,.8,.28,1) calc(var(--step) * 120ms + 90ms) backwards; }
  article[data-reveal]:focus-within,article[data-reveal]:focus-within .file-card { animation:none; opacity:1; }
}
@keyframes place-folder { from { opacity:0; translate:0 10px; } }
@keyframes file-in { from { translate:0 12px; rotate:-1deg; } }
@keyframes extract { from { opacity:0; transform:translateY(12px); } }
</style>
