<script setup lang="ts">
import { computed, ref, nextTick } from 'vue'
import { RouteLink, useRoute } from 'vuepress/client'
import { siteState, usePublicNotes, type NoteSummary } from '../data/workspace'
import JournalSelect from './JournalSelect.vue'
import JournalIcon from './JournalIcon.vue'
import PublicDataStatus from './PublicDataStatus.vue'

const tabs = [
  { name:'全部笔记', icon:'open-book', path:'/blog/' },
  { name:'标签', icon:'tag', path:'/blog/tags/' },
  { name:'归档', icon:'archive', path:'/blog/archives/' },
]
const route = useRoute()
const tab = computed(() => tabs.find(t => t.path === route.path) ?? tabs[0])
const notes = usePublicNotes()
const list = ref<HTMLElement>()
function pick(value:string) {
  tag.value = tag.value === value ? '' : value
  nextTick(() => {
    if (tag.value && list.value && list.value.getBoundingClientRect().top > innerHeight * .65) {
      list.value.scrollIntoView({ behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant':'smooth' })
    }
  })
}
const q = ref('')
const tag = ref('')
const series = ref('')
const month = ref('')
const sort = ref('time')
const tags = computed(() => {
  const map = new Map<string,number>()
  for (const n of notes.value) for (const t of n.tags) map.set(t,(map.get(t) ?? 0) + 1)
  return [...map].sort((a,b) => b[1] - a[1])
})
function options(label: string, values: string[]) {
  return [{ label, value:'' }, ...[...new Set(values.filter(Boolean))].map(value => ({ label:value, value }))]
}
const results = computed(() => notes.value.filter(n =>
  (!tag.value || n.tags.includes(tag.value)) && (!series.value || series.value === n.series) &&
  n.time.startsWith(month.value) && [n.title,n.summary,n.series,...n.tags].join(' ').toLowerCase().includes(q.value.trim().toLowerCase())
).sort((a,b) => {
  if (sort.value === 'reads') return b.reads-a.reads
  if (sort.value === 'likes') return b.likes-a.likes
  if (sort.value === 'updated') return b.updated.localeCompare(a.updated)
  return b.time.localeCompare(a.time)
}))
const groups = computed(() => {
  const groups = new Map<string,NoteSummary[]>()
  for (const n of results.value) {
    const heading = tab.value.icon === 'archive' ? n.time.slice(0,7).replace('-', ' 年 ')+' 月' : ''
    if (!groups.has(heading)) groups.set(heading,[])
    groups.get(heading)!.push(n)
  }
  return groups
})
function clear() { q.value = month.value = tag.value = series.value = '' }
</script>
<template>
  <main class="journal-page journal-shell catalogue" id="VPContent">
    <header class="index-top">
      <h1>开发笔记</h1>
      <nav aria-label="笔记浏览方式">
        <RouteLink v-for="t in tabs" :key="t.path" :class="{ here:tab===t }" :to="t.path"><JournalIcon :name="t.icon" />{{ t.name }}</RouteLink>
      </nav>
    </header>
    <PublicDataStatus />
    <template v-if="siteState==='ready'">
      <div v-if="tab.icon==='tag'" class="tags" id="tags">
        <button v-for="[t,count] in tags" :key="t" :aria-pressed="tag===t" @click="pick(t)">{{ t }} <small>{{ count }}</small></button>
      </div>
      <div class="filters">
        <label class="journal-search"><JournalIcon name="search"/><input type="search" v-model="q" aria-label="搜索笔记" placeholder="搜索标题、摘要或标签"></label>
        <JournalSelect label="系列" icon="book" v-model="series" :options="options('全部系列',notes.map(n=>n.series))"/>
        <JournalSelect v-if="tab.icon!=='tag'" label="标签" icon="tag" v-model="tag" :options="options('全部标签',tags.map(t=>t[0]))"/>
        <JournalSelect label="月份" icon="calendar" v-model="month" :options="options('全部月份',notes.map(n=>n.time.slice(0,7)))"/>
      </div>
      <div ref="list" class="count">
        <a v-if="tag && tab.icon==='tag'" href="#tags"><JournalIcon name="tag"/> {{ tag }}</a>
        <span role="status">{{ results.length }} 篇笔记</span>
        <button v-if="q||tag||series||month" @click="clear">清除筛选</button>
        <JournalSelect v-if="tab.icon!=='archive'" v-model="sort" label="排序" icon="sort" :options="[{label:'最近发布',value:'time'},{label:'最近更新',value:'updated'},{label:'阅读最多',value:'reads'},{label:'点赞最多',value:'likes'}]"/>
      </div>
      <p v-if="!results.length">没有符合条件的笔记。</p>
      <section v-for="[heading,group] in groups" :key="heading" :class="{ compact:heading }">
        <h2 v-if="heading">{{ heading }}</h2>
        <RouteLink v-for="note in group" :key="note.path" :to="note.path" class="entry">
          <time :datetime="note.time.slice(0,10)">{{ heading ? note.time.slice(8,10)+' 日' : note.time.slice(0,10) }}</time>
          <div><h3>{{ note.title }}</h3>
            <template v-if="!heading">
              <p>{{ note.summary }}</p>
              <small>{{ note.series || note.tags.slice(0,3).join(' · ') }} <span>阅读 {{ note.reads }}　点赞 {{ note.likes }}</span></small>
            </template>
          </div>
          <JournalIcon name="arrow-up-right" />
        </RouteLink>
      </section>
    </template>
  </main>
</template>
<style scoped>
.catalogue { width:min(970px,92%); }
.index-top { padding:34px 0 24px; background:linear-gradient(to right,var(--page) 35%,transparent 68%),url('/journal/lakeside-small.webp') right 52% / auto 152% no-repeat; border-radius:10px; margin-bottom:28px; }
.index-top h1 { font:600 clamp(32px,4vw,46px)/1.4 var(--serif); margin:0 0 19px; }
nav,nav a,.count,.tags,.filters { display:flex; gap:12px; align-items:center; flex-wrap:wrap; }
nav a { gap:5px; font-size:15px; padding:7px 9px; border-bottom:3px solid transparent; }
nav a:hover,.here { border-color:#719260; color:var(--pine); }
.tags { padding:15px 0 26px; gap:13px 10px; }
.tags button { padding:4px 12px; border-radius:3px 9px 3px 6px; font-size:14px; color:#44523a; background:#e9ecd9; box-shadow:0 2px #c1cab7; transition:transform .2s; }
.tags button:nth-child(3n) { background:#f7ead5; color:#785436; box-shadow:0 2px #dfcba9; }
.tags button:hover { transform:rotate(-3deg) translateY(-2px); }
.tags button[aria-pressed=true] { background:var(--pine); color:white; }
.tags small { margin-left:4px; font-family:Georgia,serif; }
.filters,.count { font-size:14px; }
.journal-search { flex:1 1 210px; }
.filters .paper-select { max-width:190px; }
.count { margin:20px 0 10px; color:#756f5d; }
.count a { font-weight:600; color:var(--pine); }
.count button { color:var(--pine); text-decoration:underline; }
.count .paper-select { margin-left:auto; }
.count :deep(.paper-trigger) { box-shadow:none; border:0; background:none; }
.entry { display:grid; align-items:baseline; grid-template-columns:100px minmax(0,1fr) 22px; gap:16px; padding:22px 4px; border-top:1px solid var(--journal-edge); transition:background .2s; }
.entry:hover { background:#f6f2e6; color:var(--pine); }
.entry time,.entry small { font-size:13px; color:#72684f; }
.entry time { font-variant-numeric:tabular-nums; }
.entry h3 { font:600 20px/1.55 var(--serif); margin:0; }
.entry p { margin:7px 0; font-size:14px; color:#666457; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
.entry small { display:flex; justify-content:space-between; color:var(--pine); flex-wrap:wrap; }
.entry small span { margin-left:auto; color:#786c58; }
.compact h2 { font:600 24px var(--serif); color:var(--pine); margin:24px 0 10px; }
.compact .entry { grid-template-columns:46px minmax(0,1fr) 18px; padding:11px 4px; border-top-style:dashed; }
.compact h3 { font-size:17px; }
@media(max-width:700px) {
  .index-top { padding:16px 0; background-image:linear-gradient(to right,var(--page) 20%,#fcfaf4da 52%,transparent),url('/journal/lakeside-small.webp'); }
  nav { gap:4px; }
  nav a { background:#fcfaf4ee; padding:6px; font-size:14px; }
  .filters { gap:9px; }
  .filters .paper-select { flex:1; font-size:13px; }
  .filters :deep(.paper-trigger) { padding:6px; gap:2px; }
  .filters :deep(.control-symbol) { display:none; }
  .journal-search { flex-basis:100%; }
  .entry { grid-template-columns:1fr 18px; gap:6px; padding:17px 0; }
  .entry time { grid-column:1/-1; }
  .compact time { grid-column:1; }
  .entry h3 { font-size:17px; }
}
</style>
