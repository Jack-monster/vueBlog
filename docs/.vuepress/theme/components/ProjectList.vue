<script setup lang="ts">
import JournalIcon from "./JournalIcon.vue"
import ProjectArt from './ProjectArt.vue'
import PublicDataStatus from './PublicDataStatus.vue'
import { computed, ref } from 'vue'
import { RouteLink } from 'vuepress/client'
import { siteState, usePublicNotes, usePublicSite } from '../data/workspace'
import { projectKey, projectPath } from '../data/home'
import { vReveal } from '../home/reveal'

const props = defineProps<{ featured?: boolean }>()
const workspace = usePublicSite()
const notes = usePublicNotes()
const noteTitles = computed(() => new Map(notes.value.map(note => [note.path, note.title])))
const selected = ref(false)
const rows = ref(false)
const projects = computed(() => workspace.value.projects.filter(item => !(props.featured || selected.value) || item.featured))
const openKey = ref('')
function toggle(key: string) { openKey.value = openKey.value === key ? '' : key }
</script>
<template>
  <component :is="featured ? 'div' : 'main'" :id="featured ? undefined : 'VPContent'" :class="{ 'journal-page journal-shell portfolio': !featured }">
    <header v-if="!featured" class="project-cover">
      <h1>项目档案</h1>
      <p>这里收着我做过的项目、开发笔记和一些小工具。</p>
    </header>
    <PublicDataStatus v-if="!featured" />
    <div v-if="!featured && siteState==='ready'" class="toolbar">
      <div class="project-tabs" role="group" aria-label="筛选项目">
        <button type="button" :aria-pressed="!selected" @click="selected=false"><JournalIcon name="folder" />全部项目 <small>{{ workspace.projects.length }}</small></button>
        <button type="button" :aria-pressed="selected" @click="selected=true"><JournalIcon name="star" />精选项目 <small>{{ workspace.projects.filter(item=>item.featured).length }}</small></button>
      </div>
      <div class="views" role="group" aria-label="切换布局">
        <button type="button" aria-label="卡片视图" :aria-pressed="!rows" @click="rows=false"><JournalIcon name="grid" /></button>
        <button type="button" aria-label="列表视图" :aria-pressed="rows" @click="rows=true"><JournalIcon name="list" /></button>
      </div>
    </div>
    <p v-if="!featured && siteState==='ready' && !projects.length" class="empty">暂时没有{{ selected?'精选':'' }}项目。</p>
    <div class="project-list" :class="{ gallery: !featured, rows }">
    <article v-for="(item, index) in projects" :key="projectKey(item)" v-reveal :style="{ '--step': Math.min(index, 3) }" :class="{ open: openKey === projectKey(item) }">
      <div class="folder-tab">{{ item.tags[0] || '项目' }}</div>
      <div class="folder-body">
        <div class="file-card">
          <button v-if="!featured || item.coverUrl" class="cover-button" type="button" :aria-label="'查看'+item.title+'的成果'" :aria-expanded="openKey===projectKey(item)" @click="toggle(projectKey(item))">
            <ProjectArt :project="item" />
            <span v-if="item.featured" class="bookmark" title="精选项目"><JournalIcon name="star" /></span>
          </button>
          <div class="description">
            <h3><RouteLink :to="projectPath(item)">{{ item.title }}</RouteLink></h3>
            <p>{{ item.description }}</p>
            <strong v-if="item.highlights[0]" class="outcome"><JournalIcon v-if="!featured" name="chart" /> {{ item.highlights[0] }}</strong>
          </div>
          <div v-if="openKey === projectKey(item)" class="file-details">
            <ul aria-label="项目成果"><li v-for="line in item.highlights.slice(1)" :key="line">{{ line }}</li></ul>
            <small v-if="item.tags.length">{{ item.tags.join(' · ') }}</small>
            <ul v-if="item.notes?.some(path => noteTitles.has(path))" aria-label="项目相关笔记">
              <li v-for="path in item.notes.filter(path => noteTitles.has(path))" :key="path"><RouteLink :to="path">{{ noteTitles.get(path) }} <JournalIcon name="arrow-right" /></RouteLink></li>
            </ul>
          </div>
        </div>
        <div class="pocket">
          <button type="button" :aria-expanded="openKey === projectKey(item)" @click="toggle(projectKey(item))">
            <JournalIcon name="project-card" />{{ openKey === projectKey(item) ? '收起详情' : '展开详情' }}
          </button>
          <RouteLink :to="projectPath(item)"><JournalIcon name="file" /> 项目档案</RouteLink>
          <a v-if="item.sourceUrl" :href="item.sourceUrl"><JournalIcon name="code" /> 源码</a>
        </div>
      </div>
    </article>
    </div>
  </component>
</template>
<style scoped>
.portfolio { width:var(--frame); }
.project-cover { padding:clamp(46px,5.3vw,78px) 0; background:linear-gradient(90deg,var(--page) 33%,transparent 56%),url('/journal/studio.webp') center right/auto 100% no-repeat; }
.project-cover h1 { color:var(--ink); margin:0; font:600 clamp(36px,4vw,56px)/1.3 var(--serif); letter-spacing:.035em; }
.project-cover h1::after { content:''; display:block; width:4.1em; height:7px; margin-top:-4px; rotate:-1.5deg; background:#e4b55c; clip-path:polygon(0 45%,50% 0,100% 46%,94% 83%,58% 55%,3% 100%); }
.project-cover p { max-width:41%; margin:18px 0 0; color:#5c604d; font-size:16px; line-height:1.9; }
.toolbar,.toolbar>div,.toolbar button { display:flex; align-items:center; }
.toolbar { justify-content:space-between; margin:28px 0 34px; border-bottom:1px solid var(--journal-edge); }
.project-tabs { gap:clamp(10px,2vw,28px); }
.toolbar button { gap:8px; color:#706b5c; min-height:40px; font-size:16px; }
.project-tabs button { min-height:54px; border-bottom:3px solid transparent; margin-bottom:-1px; padding:0 4px; }
.project-tabs small { font:italic 16px Georgia,serif; }
.toolbar button:hover,.toolbar button[aria-pressed=true] { color:#3e6745; }
.project-tabs button[aria-pressed=true] { border-color:#6a8658; font-weight:600; }
.views { gap:4px; }
.views button { width:37px; justify-content:center; border-radius:6px; min-height:34px; }
.views button[aria-pressed=true] { background:#e6ead9; box-shadow:inset 0 0 0 1px #c7ceb5; }
.empty { text-align:center; color:var(--journal-muted); }
@media(max-width:1110px) {
  .project-cover { background-size:100% 100%,60% auto; padding-block:36px; }
}
@media(max-width:690px) {
  .project-cover { padding:8px 0 40%; background:url('/journal/studio.webp') bottom center/100% auto no-repeat; }
  .project-cover p { max-width:100%; margin-top:10px; font-size:14px; }
  .toolbar { margin:12px 0 24px; }
  .toolbar button { font-size:14px; gap:5px; }
  .views button { width:32px; }
}
@media(max-width:380px) { .project-tabs svg { display:none; } }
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

.gallery { gap:32px 24px; grid-template-columns:repeat(3,minmax(0,1fr)); align-items:stretch; }
.gallery article { display:flex; flex-direction:column; min-width:0; margin-top:29px; }
.gallery article:nth-child(3n) { --folder:#c4d6d6; --edge:#9eb5b5; }
.gallery .folder-tab { height:30px; max-width:85%; padding:5px 22px; font-size:16px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.gallery .folder-body,.gallery .file-card { display:flex; flex-direction:column; flex:1; }
.gallery .folder-body { padding-top:11px; }
.gallery .file-card { margin-inline:0; padding:7px 7px 10px; background:#fffcf3; }
.cover-button { display:block; position:relative; width:100%; border-radius:2px; cursor:pointer; }
.project-list:not(.gallery) .cover-button { margin-bottom:14px; }
.cover-button .project-art { border-radius:3px; }
.bookmark { position:absolute; top:-9px; right:12px; width:28px; height:44px; background:linear-gradient(90deg,#943c26,#be5634 12% 88%,#923922); clip-path:polygon(0 0,100% 0,100% 100%,50% 80%,0 100%); color:#ffedb4; padding-top:6px; transform-origin:top; }
.bookmark svg { fill:#f9d687; font-size:14px; }
.gallery .description { padding:15px 11px 18px; display:flex; flex:1; flex-direction:column; align-items:start; }
article h3 a:hover { color:var(--pine); text-decoration:underline; text-underline-offset:4px; }
.gallery h3 { font-size:clamp(19px,1.65vw,23px); }
.gallery p { line-height:1.85; margin-bottom:16px; }
.gallery .outcome { font-size:14px; color:#496345; margin-top:auto; }
.gallery .outcome svg { margin-right:4px; }
.gallery .pocket { padding:5px 17px; gap:4px 10px; }
.gallery .pocket :is(button,a) { font:500 14px system-ui; color:#413d31; }
.gallery .pocket :is(button,a):hover { text-decoration:underline; text-underline-offset:4px; }
.gallery .file-details { padding:0 11px 19px; }
.gallery:has(.open) { align-items:start; }
.rows { grid-template-columns:1fr; gap:14px; }
.rows .file-card { display:grid; grid-template-columns:30% 1fr; align-items:center; gap:0 12px; }
.rows .description { padding:6px 12px 18px; }
.rows .file-details { grid-column:2; }
@media(max-width:1040px) {
  .gallery:not(.rows) { grid-template-columns:repeat(2,minmax(0,1fr)); }
}
@media(max-width:690px) {
  .gallery:not(.rows) { grid-template-columns:1fr; }
  .rows .file-card { display:flex; align-items:stretch; padding:8px; }
  .rows .cover-button { display:none; }
  .rows .description { padding:6px 10px 16px; }
  .rows { gap:6px; }
}
@media(prefers-reduced-motion:no-preference) {
  .project-cover { animation:journal-settle .55s ease-out backwards; }
  .bookmark { transition:transform .32s ease-out; }
  article:hover .bookmark,article:focus-within .bookmark { transform:scaleY(1.2); }
}
</style>
