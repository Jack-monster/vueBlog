<script setup lang="ts">
import { computed } from 'vue'
import { RouteLink, usePageData } from 'vuepress/client'
import { projectKey as keyOf } from '../data/home'
import { siteState, usePublicSite } from '../data/workspace'
import JournalIcon from './JournalIcon.vue'
import ProjectArt from './ProjectArt.vue'
import PublicDataStatus from './PublicDataStatus.vue'

const props = defineProps<{ projectKey?: string }>()
const page = usePageData()
const site = usePublicSite()
const project = computed(() => {
  const items = site.value.projects
  if (props.projectKey === undefined) return items.find(item => item.docsUrl === page.value.path)
  // 兼容为存量项目分配 slug 之前分享的标题链接。
  return items.find(item => keyOf(item) === props.projectKey) ?? items.find(item => item.title === props.projectKey)
})
const related = computed(() => site.value.notes.filter(note => project.value?.notes?.includes(note.path)))
</script>

<template>
  <section class="dossier">
    <RouteLink to="/projects/"><JournalIcon name="arrow-left" /> 全部项目</RouteLink>
    <PublicDataStatus />
    <template v-if="project">
      <header>
        <div>
          <h1>{{ project.title }}</h1>
          <p>{{ project.description }}</p>
          <small v-if="project.tags.length"><JournalIcon name="code" /> {{ project.tags.join(' · ') }}</small>
        </div>
        <figure><ProjectArt :project="project" /></figure>
      </header>
      <div class="links" v-if="(projectKey && project.docsUrl) || project.sourceUrl">
        <a v-if="projectKey && project.docsUrl" :href="project.docsUrl"><JournalIcon name="file" /> 项目文档</a>
        <a v-if="project.sourceUrl" :href="project.sourceUrl"><JournalIcon name="github" /> 查看源码</a>
      </div>
      <ol v-if="project.highlights.length" aria-label="项目成果">
        <li v-for="(line,index) in project.highlights" :key="index">{{ line }}</li>
      </ol>
      <nav v-if="related.length" aria-label="项目相关笔记">
        <RouteLink v-for="note in related" :key="note.path" :to="note.path"><JournalIcon name="book" /> {{ note.title }} <JournalIcon name="arrow-right" /></RouteLink>
      </nav>
    </template>
    <p v-else-if="projectKey && siteState === 'ready'">找不到这份项目档案，可能已更名或下架。</p>
  </section>
</template>

<style scoped>
.dossier { margin-bottom:28px; }
header { display:grid; grid-template-columns:1fr 39%; align-items:center; gap:24px; margin:26px 0; }
.dossier h1 { margin:0 0 12px; color:var(--ink); font:600 clamp(25px,3.5vw,36px)/1.4 var(--serif); }
p { color:var(--journal-muted); line-height:1.95; margin:12px 0; }
small { font-size:14px; line-height:1.8; color:#976036; }
figure { position:relative; margin:0 8px; padding:9px 9px 22px; rotate:3deg; background:#fffef8; box-shadow:0 0 0 1px #ddcfb4,0 8px 16px -5px #72572c52; }
figure::before { content:''; position:absolute; top:-10px; left:34%; width:32%; height:23px; rotate:-6deg; background:repeating-linear-gradient(45deg,#b9ba8999 0 3px,#c4c69399 3px 6px); }
ol { counter-reset:outcome; list-style:none; display:grid; grid-template-columns:repeat(auto-fit,minmax(min(205px,100%),1fr)); gap:16px; margin:26px 0 18px; padding:22px 0; border-block:1px dashed #ccbfa4; }
li { counter-increment:outcome; text-wrap:balance; display:flex; align-items:center; gap:12px; font:600 17px/1.6 var(--serif); }
li::before { content:counter(outcome,decimal-leading-zero); color:#ac6933; font:italic 24px Georgia,serif; }
.links { display:flex; gap:24px; }
a { display:inline-flex; align-items:center; gap:7px; color:var(--journal-green); padding:5px 0; line-height:1.65; }
a:hover { text-decoration:underline; text-underline-offset:4px; }
@media(max-width:700px) {
  header,ol { grid-template-columns:1fr; }
  header { gap:30px; margin-top:15px; }
  figure { width:90%; justify-self:center; rotate:1.5deg; margin-bottom:10px; }
}
@media(prefers-reduced-motion:no-preference) {
  figure { animation:pin .68s ease-out backwards; transition:rotate .3s; }
  figure:hover { rotate:0deg; }
  @keyframes pin { from { opacity:0; transform:perspective(600px) translateY(-15px) rotateX(25deg); } }
}
</style>
