<script setup lang="ts">
import JournalIcon from "./JournalIcon.vue"
import { computed } from 'vue'
import { RouteLink, usePageData } from 'vuepress/client'
import { usePublicNotes, usePublicSite } from '../data/workspace'

const page = usePageData()
const workspace = usePublicSite()
const publications = usePublicNotes()
const project = computed(() => workspace.value.projects.find(item => item.docsUrl === page.value.path))
const related = computed(() => publications.value.filter(note => project.value?.notes?.includes(note.path)))
</script>

<template>
  <div class="journal-document">
    <section v-if="project" class="journal-page journal-cover dossier">
      <RouteLink to="/projects/"><JournalIcon name="arrow-left" /> 项目档案</RouteLink>
      <h2>{{ project.title }}</h2>
      <p>{{ project.description }}</p>
      <ul><li v-for="result in project.highlights" :key="result">{{ result }}</li></ul>
      <nav v-if="related.length" aria-label="项目相关笔记">
        <RouteLink v-for="note in related" :key="note.path" :to="note.path">{{ note.title }} <JournalIcon name="arrow-right" /></RouteLink>
      </nav>
    </section>
  </div>
</template>

<style scoped>
.dossier { margin-block:18px 24px; padding-block:clamp(17px,3vw,28px); }
.dossier h2 { margin:12px 0 6px; font:600 clamp(23px,4vw,34px)/1.4 var(--journal-serif); }
ul { margin-block:12px; padding-inline-start:1.25rem; list-style:disc; }
a { color:var(--journal-green); }
</style>
