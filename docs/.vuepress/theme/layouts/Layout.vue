<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted, onUnmounted, ref, watch } from 'vue'
import { usePageData, useRoute, RouteLink, Content } from 'vuepress/client'
import JournalNav from '../components/JournalNav.vue'
import JournalReadingProgress from '../components/JournalReadingProgress.vue'
import ProjectDossier from '../components/ProjectDossier.vue'
import NoteIndex from '../components/NoteIndex.vue'
import { refreshPublicSite } from '../data/workspace'
import legacy from '../data/legacyNoteRoutes.json'

const NotebookReader = defineAsyncComponent(() => import('../components/NotebookReader.vue'))
const mounted = ref(false)
// 页面切换和标签页重新可见时同步。后台标签页不轮询。
function syncSite() {
  if (!document.hidden && route.path !== '/workspace/') void refreshPublicSite()
}
let timer: number
onMounted(() => {
  mounted.value = true
  document.addEventListener('visibilitychange', syncSite)
  timer = window.setInterval(syncSite, 60000)
})
onUnmounted(() => {
  document.removeEventListener('visibilitychange', syncSite)
  window.clearInterval(timer)
})
const route = useRoute()
watch(() => route.path, syncSite)
const page = usePageData()
const path = computed(() => page.value.path)
const projectDetail = computed(() => mounted.value && path.value === '/projects/' && typeof route.query.project === 'string')
const legacySlug = computed(() => (legacy as Record<string,string>)[path.value])
const index = computed(() => ['/blog/', '/blog/tags/', '/blog/archives/', '/blog/categories/'].includes(path.value))
const entry = computed(() => ['/', '/about/', '/projects/', '/workspace/'].includes(path.value))
</script>

<template>
  <div class="journal-site">
    <a href="#VPContent" class="skip">跳到正文</a>
    <JournalNav />
    <main v-if="projectDetail" id="VPContent" class="journal-page journal-shell static-page">
      <ProjectDossier :project-key="String(route.query.project)" />
    </main>
    <Content v-else-if="entry" :key="path" />
    <NoteIndex v-else-if="index || (mounted && path === '/notebook/' && !route.query.note)" :key="path" />
    <NotebookReader v-else-if="legacySlug || path === '/notebook/'" :slug="legacySlug" :key="path" />
    <main v-else id="VPContent" class="journal-page journal-shell static-page">
      <ProjectDossier v-if="path.startsWith('/projects/')" />
      <template v-else><RouteLink to="/blog/">← 全部笔记</RouteLink><h1>{{ page.title }}</h1></template>
      <Content class="vp-doc" />
    </main>
    <footer class="site-foot">
      <span>© {{ new Date().getFullYear() }} Jason</span>
      <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">渝ICP备2026018662号</a>
      <RouteLink to="/workspace/">写作工作台</RouteLink>
    </footer>
    <JournalReadingProgress />
  </div>
</template>
