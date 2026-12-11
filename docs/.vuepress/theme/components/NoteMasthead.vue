<script setup lang="ts">
import { computed } from 'vue'
import { RouteLink, useRouteLocale } from 'vuepress/client'
import { useReadingTimeLocale } from '@vuepress/plugin-reading-time/client'
import ThemeMeta from 'vuepress-theme-plume/components/VPDocMeta.vue'
import { useData, useLastUpdated, usePostsPageData, useInternalLink } from 'vuepress-theme-plume/composables'
import { homeData } from '../data/home'

const { page, frontmatter, collection, theme } = useData<'post'>()
const { isPosts } = usePostsPageData()
const locale = useRouteLocale()
const reading = useReadingTimeLocale()
const { datetime, isoDatetime } = useLastUpdated()
const { tags: tagIndex } = useInternalLink()
const isNote = computed(() => isPosts.value && locale.value === '/' && !frontmatter.value.draft && !frontmatter.value.badge)
const meta = computed(() => collection.value?.meta ?? {})
const published = computed(() => {
  const value = frontmatter.value.createTime
  return typeof value === 'string' && meta.value.createTime !== false && theme.value.createTime !== false
    ? value.split(/[ T]/)[0].replaceAll('/', '-') : ''
})
</script>

<template>
  <ThemeMeta v-if="!isNote">
    <template v-for="(_, slot) in $slots" #[slot]><slot :name="slot" /></template>
  </ThemeMeta>
  <header v-else class="note-masthead">
    <nav aria-label="笔记分类" class="topics">
      <RouteLink to="/blog/">技术笔记</RouteLink>
      <template v-if="meta.tags !== false && tagIndex?.link">
        <RouteLink v-for="tag in frontmatter.tags?.slice(0, 4)" :key="tag"
          :to="tagIndex.link + '?tag=' + encodeURIComponent(tag)">{{ tag }}</RouteLink>
      </template>
    </nav>
    <h1>{{ frontmatter.title || page.title }}</h1>
    <div class="byline">
      <img :src="homeData.profile.avatar" alt="" width="24" height="24">
      <strong>{{ homeData.profile.name }}</strong>
      <time v-if="published" :datetime="published" :title="'发布于 ' + published">{{ published }}</time>
      <span v-if="frontmatter.readingTime !== false && meta.readingTime !== false && reading.time">{{ reading.time }}</span>
    </div>
    <small v-if="datetime">最近更新 <time :datetime="isoDatetime">{{ datetime }}</time></small>
  </header>
</template>

<style scoped>
.note-masthead {
  --cover-ink:#373d31; --cover-meta:#695e4b; --cover-accent:#456048;
  position: relative; isolation: isolate; overflow: hidden;
  padding: 32px; border:1px solid var(--journal-edge); border-radius:4px 9px 0 0;
  background:linear-gradient(90deg,#859176 0 7px,transparent 7px),linear-gradient(115deg,#fbf6e9,#efe6d1);
  box-shadow:var(--journal-shadow); color:var(--cover-ink);
}
.topics, .byline { display: flex; align-items: center; flex-wrap: wrap; }
.topics { gap: 8px; font-size: 14px; color: var(--cover-accent); }
.topics a + a::before { content: "/"; margin-right: 8px; opacity: .6; }
.topics a:hover { text-decoration: underline; }
h1 { font-family:var(--journal-serif); margin: 20px 0 24px; font-size: 32px; line-height: 1.25; font-weight: 600; text-wrap: balance; overflow-wrap: anywhere; }
.byline { gap: 8px; font-size: 12px; color: var(--cover-meta); }
.byline img { border-radius: 50%; object-fit: cover; }
.byline strong { font-size: 14px; color: var(--cover-ink); font-weight: 500; }
.byline > :nth-child(n+3)::before { content: "·"; margin-right: 8px; }
small { display: block; margin-top: 8px; font-size: 12px; color: var(--cover-meta); }
@media (max-width: 767px) { .note-masthead { padding: 24px; } }
</style>
