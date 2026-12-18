<script setup lang="ts">
import JournalIcon from "./JournalIcon.vue"
import { computed, ref } from 'vue'
import { RouteLink } from 'vuepress/client'
import PublicDataStatus from './PublicDataStatus.vue'
import { siteState, usePublicNotes, usePublicSite } from '../data/workspace'
import ProjectList from './ProjectList.vue'
import DeskPostcard from '../home/DeskPostcard.vue'
import RecentJournal from '../home/RecentJournal.vue'
import { vReveal } from '../home/reveal'
import ActivityCalendar from '../home/ActivityCalendar.vue'
import { homeData } from '../data/home'
import '@fontsource/caveat/latin-600.css'

const publications = usePublicNotes()
const workspace = usePublicSite()
const profile = computed(() => workspace.value.profile)
const introLines = computed(() => [
  profile.value.role === homeData.profile.role ? '写 Java，也写一路踩过的坑。' : profile.value.role,
  `在 ${profile.value.internship.company} 做 ${profile.value.internship.position}。`,
])
// 西文按词、中文按字排入，以免逐字动效拆散技术名词。
const inkLines = computed(() => introLines.value.map(line => line.match(/TCL TV|Spring AI|[A-Za-z]+|./gu) ?? []))
const introRun = ref(0)
// 以首次发布日排序，同日沿用接口顺序，编辑不会把旧文顶到最前。
const recent = computed(() => {
  const seen = new Set<string>()
  return [...publications.value]
    .sort((a,b) => b.time.slice(0,10).localeCompare(a.time.slice(0,10)))
    .filter(note => {
      if (!note.path || seen.has(note.path)) return false
      seen.add(note.path)
      return true
    }).slice(0,4)
})
const recentPaths = computed(() => new Set(recent.value.map(note => note.path)))
const publicNotes = computed(() => new Map(publications.value.map(note => [note.path, note])))
type PopularNote = { link: string, title: string, reads: number, likes: number }
function selectPopular(candidates: unknown): PopularNote[] {
    if (!Array.isArray(candidates)) return []
    const ranked: PopularNote[] = []
    const seen = new Set(recentPaths.value)
    for (const candidate of candidates) {
      if (!candidate || seen.has(candidate.link)) continue
      const note = publicNotes.value.get(candidate.link)
      const { reads, likes } = candidate
      if (!note || !Number.isSafeInteger(reads) || reads < 1 || !Number.isSafeInteger(likes) || likes < 0) continue
      ranked.push({ link: note.path, title: note.title, reads, likes })
      seen.add(note.path)
      if (ranked.length === 4) break
    }
    return ranked
}
const currentPopular = computed(() => selectPopular(workspace.value.popular))
const chosen = ref<'popular' | 'featured'>()
const featured = computed(() => [...new Set(workspace.value.featured)].flatMap(link => {
  const note = publicNotes.value.get(link)
  return note && !recentPaths.value.has(link) ? [{ link, title:note.title }] : []
}).slice(0, 4))
const showPopular = computed(() => !featured.value.length || (currentPopular.value.length > 0 && (chosen.value ? chosen.value === 'popular' : currentPopular.value.length >= 3)))
const rankings = computed(() => [
  { key:'popular', active:showPopular.value, notes:currentPopular.value },
  { key:'featured', active:!showPopular.value, notes:featured.value },
].filter(group => group.notes.length))

function drift(event:PointerEvent) {
  if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const el = event.currentTarget as HTMLElement
  el.style.setProperty('--drift', (event.clientX / window.innerWidth - .5) * 14 + 'px')
}
</script>

<template>
  <main class="personal-home" id="VPContent">
    <section class="hero" aria-labelledby="home-name" @pointermove="drift">
      <div class="scene">
        <img src="/journal/lakeside.webp" srcset="/journal/lakeside-small.webp 1000w, /journal/lakeside.webp 1942w" sizes="(max-width:670px) 110vw, (max-width:1050px) 860px, min(74vw, 1170px)" alt="湖边的书桌上，虎斑猫望着远处雪山和松林" width="1942" height="809" fetchpriority="high">
        <i v-for="i in 3" :key="i" :style="{ '--n':i }" aria-hidden="true"></i>
      </div>
      <div class="identity">
        <h1 id="home-name">你好，我是 <i>{{ profile.name }}<svg viewBox="0 0 164 20" aria-hidden="true"><path d="M4 14Q78 -2 160 10Q84 6 19 18" /></svg></i>。</h1>
        <div class="intro-block">
          <p class="intro-copy" :key="introRun">
            <span class="visually-hidden">{{ introLines.join('') }}</span>
            <span v-for="(line, row) in inkLines" :key="row" class="ink-line" aria-hidden="true"><span
              v-for="(word, index) in line" :key="index" class="ink-word" :class="{ marked: word === profile.internship.company }"
              :style="{ '--delay': (row * inkLines[0].length + index) * 34 + 140 + 'ms' }">{{ word }}</span></span>
          </p>
          <button type="button" class="replay" aria-label="重播自我介绍" title="重播自我介绍" @click="introRun++"><JournalIcon name="refresh" /></button>
        </div>
        <p v-if="profile.jobStatus?.visible" class="availability">{{ profile.jobStatus.text }}</p>
        <div class="actions">
          <RouteLink class="primary" to="/blog/"><JournalIcon name="open-book" />阅读笔记</RouteLink>
          <RouteLink class="secondary" to="/projects/"><JournalIcon name="folder" />查看项目</RouteLink>
        </div>
      </div>
    </section>
    <div class="pages">
      <PublicDataStatus />
      <div class="desk" :class="{ solo:!rankings.length }" v-if="siteState==='ready'">
        <RecentJournal :notes="recent" />
        <aside v-if="rankings.length" v-reveal id="popular">
          <header class="heading">
            <h2><img src="/journal/books.svg" alt="">{{ showPopular ? '热门笔记' : '精选笔记' }}</h2>
            <button v-if="featured.length && currentPopular.length" @click="chosen = showPopular ? 'featured' : 'popular'">
              <JournalIcon :name="showPopular?'book':'flame'" />{{ showPopular ? '精选' : '热门' }}
            </button>
          </header>
          <div class="rank-pages">
          <ol v-for="group in rankings" :key="group.key" :inert="!group.active" :aria-hidden="!group.active">
            <li v-for="(note,i) in group.notes" :key="note.link" :style="{ '--step':i }">
              <RouteLink :to="note.link">
                <b>0{{ i+1 }}</b>
                <div><strong>{{ note.title }}</strong>
                  <small v-if="'reads' in note">近 30 天 · {{ note.reads }} 阅读 · {{ note.likes }} 点赞</small>
                </div>
              </RouteLink>
            </li>
          </ol>
          </div>
        </aside>
      </div>
      <ActivityCalendar v-if="siteState==='ready' && publications.length" v-reveal :notes="publications" />
      <section v-if="workspace.projects.some(item=>item.featured)" id="projects">
        <header class="heading" v-reveal><h2><JournalIcon name="folder" />精选项目</h2><RouteLink to="/projects/">全部项目 <JournalIcon name="arrow-right" /></RouteLink></header>
        <ProjectList featured />
      </section>
      <footer id="about" v-reveal class="home-contact">
        <DeskPostcard />
        <div>
          <RouteLink to="/about/" class="signature">{{ profile.name }}</RouteLink>
          <p>{{ profile.school }}</p>
          <nav aria-label="联系方式"><a :href="profile.github"><JournalIcon name="github" />GitHub</a><a :href="'mailto:' + profile.email"><JournalIcon name="mail" /> 写邮件</a></nav>
        </div>
      </footer>
    </div>
  </main>
</template>

<style scoped>
.personal-home {
  --script:'Kaiti SC',KaiTi,var(--serif);
  --mono:ui-monospace,Menlo,Consolas,monospace;
  --brand:var(--pine); --zero:#e9e6d9; --one:#c2cea0; --two:#91ac76; --three:#648958; --four:#385d44;
  color:var(--ink);
}
.hero { position:relative; isolation:isolate; display:grid; align-items:center; min-height:clamp(360px,31.5vw,490px); overflow:hidden; }
.scene { position:absolute; z-index:-1; inset:0 0 0 auto; width:min(72%,1150px); mask-image:linear-gradient(to right,transparent,#000 35%),linear-gradient(#000 87%,transparent); mask-composite:intersect; }
.scene img { width:100%; height:100%; object-fit:cover; object-position:80% 52%; max-width:none; }
.scene i { position:absolute; top:30%; left:calc(46% + var(--n)*12%); width:9px; height:14px; background:#dca940; border-radius:100% 0; opacity:0; }
.identity,.pages { width:var(--frame); margin-inline:auto; }
.identity { padding-block:40px 54px; }
h1 { display:flex; align-items:baseline; font:600 clamp(39px,3.8vw,59px)/1.3 var(--serif); letter-spacing:-.055em; margin:0; }
h1 i,.signature { position:relative; font:600 1.45em/1 Caveat,cursive; color:#436a49; margin-inline:.2em .09em; letter-spacing:-.04em; }
h1 svg { position:absolute; left:2%; width:108%; bottom:-12%; fill:#dfaa51; transform:rotate(-2deg); }
.intro-block { display:flex; align-items:flex-end; gap:6px; margin:24px 0 26px; }
.intro-copy { margin:0; max-width:24em; color:#51564b; font-size:clamp(16px,1.3vw,19px); line-height:1.95; }
.visually-hidden { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
.ink-line { display:block; }
.ink-word { display:inline-block; white-space:pre; }
.marked { background:linear-gradient(transparent 70%,#dce1bd 0 89%,transparent 90%); }
.replay { padding:5px; color:#817d69; font-size:14px; }
.replay:hover { color:var(--pine); transform:rotate(35deg); }
.actions,.actions a,.heading,.heading h2,.heading a,.heading button,.home-contact nav,.home-contact nav a { display:flex; align-items:center; }
.availability { margin:-10px 0 16px; color:var(--pine); }
.actions { gap:14px; }
.actions a { padding:0 20px; height:45px; border-radius:9px; border:1px solid #c6b999; color:#584e39; background:linear-gradient(#fffcf3,#f6efde); box-shadow:inset 0 1px #ffffff80,0 2px #d4c8ac,0 5px 8px #4634120b; gap:9px; font-size:15px; font-weight:550; }
.actions .primary { background:linear-gradient(#637f54,#526f49); border-color:#49633d; color:white; box-shadow:inset 0 1px #ffffff40,0 2px #395238,0 6px 9px #41481e16; }
.actions a:hover { translate:0 -2px; }
.actions a:active { translate:0 2px; box-shadow:none; }
.actions svg { font-size:17px; }
.desk { display:grid; grid-template-columns:minmax(0,1.85fr) minmax(0,1fr); gap:clamp(26px,3.8vw,58px); margin-top:30px; align-items:stretch; }
.desk.solo { grid-template-columns:1fr; }
.heading { justify-content:space-between; margin-bottom:18px; }
.heading h2,.pages :deep(.period h2) { font:600 26px/1.4 var(--serif); margin:0; gap:10px; letter-spacing:.025em; }
.heading img { width:34px; height:34px; }
.heading a,.heading button { gap:6px; font-size:14px; color:#626e50; min-height:35px; }
.heading a:hover,.heading button:hover { text-decoration:underline; text-underline-offset:4px; }
#popular,.desk :deep(.latest) { display:flex; flex-direction:column; padding-block:21px 13px; padding-right:24px; border:1px solid #ded4bd; box-shadow:0 3px 0 -1px #fefbf0,0 4px 0 -1px #dbcfb7,0 10px 23px -14px #664c284d; }
#popular { position:relative; padding-left:24px; background:linear-gradient(115deg,#fffdf6,#faf5e7); border-radius:5px 12px 6px 5px; }
#popular::before { content:''; width:77px; height:21px; position:absolute; top:-10px; left:calc(50% - 39px); background:repeating-linear-gradient(45deg,#faf7e025 0 5px,#d8daba33 5px 10px),#b1ba91c7; rotate:-5deg; clip-path:polygon(1% 0,100% 0,98% 20%,100% 50%,98% 80%,100% 100%,0 100%,2% 75%,0 50%,2% 25%); }
.desk :deep(.heading) { display:flex; align-items:center; justify-content:space-between; margin:0 0 5px; }
.desk :deep(.heading h2) { display:flex; align-items:center; gap:10px; font:600 23px/1.4 var(--serif); letter-spacing:.025em; margin:0; }
.desk :deep(.heading img) { width:32px; height:32px; }
.desk :deep(ol) { flex:1; display:grid; grid-auto-rows:1fr; list-style:none; margin:0; padding:0; }
.desk :deep(li) { min-width:0; margin:0; }
/* 两份榜单共用一个网格区域，切换时保留较高一份的自然高度。 */
.rank-pages { display:grid; flex:1; grid-template-columns:minmax(0,1fr); }
.rank-pages ol { grid-area:1/1; }
.rank-pages ol[inert] { visibility:hidden; }
#popular li { display:grid; align-content:center; }
#popular li a div { min-width:0; }
#popular li strong { overflow-wrap:anywhere; }
.desk :deep(li+li) { border-top:1px dashed #dcd4c2; }
li a { display:flex; gap:14px; align-items:baseline; padding:15px 0; }
li b { flex:none; color:#b47a46; font:600 24px/1 Caveat,cursive; }
li strong { display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; font-size:15px; line-height:1.75; font-weight:500; }
li small { display:block; margin-top:5px; color:#776a52; }
li a:hover { color:#64814c; translate:3px; }
#projects,.home-contact { margin-top:48px; }
.home-contact { display:flex; gap:6%; justify-content:center; align-items:center; padding:10px 28px; border-block:1px dashed #cfc6af; background:linear-gradient(110deg,#f4efdf,transparent); }
.home-contact :deep(.postcard) { width:225px; }
.signature { font-size:44px; margin:0; }
.home-contact p { margin:8px 0; font-size:14px; color:#6a6351; }
.home-contact nav { gap:20px; font-size:14px; }
.home-contact nav a { gap:7px; min-height:40px; color:var(--pine); }
@media(prefers-reduced-motion:no-preference){
  .scene img { transform:scale(1.02) translateX(var(--drift,0px)); transition:transform .9s ease-out; animation:paint 1.1s ease-out; }
  .scene i { animation:leaf 12s ease-in calc(var(--n)*3.1s) infinite; }
  .actions a,li a,.replay { transition:translate .22s,transform .3s; }
  h1,.actions,[data-reveal="shown"],ol:not([inert]) li { animation:journal-settle .55s ease-out backwards; }
  .actions { animation-delay:.35s; }
  li { animation-delay:calc(var(--step)*110ms); }
  .ink-word { animation:write .38s ease-out var(--delay) backwards; }
  h1 svg { transform-origin:left; animation:underline .6s .36s ease-out backwards; }
}
@keyframes paint { from { opacity:.4; scale:1.045; } }
@keyframes leaf { 0% { transform:translate(70px,-130px) rotate(0deg); } 8%,36% { opacity:.75; } 25% { transform:translate(-40px,55px) rotate(260deg); } 47%,100% { transform:translate(-130px,220px) rotate(510deg); opacity:0; } }
@keyframes underline { from { scale:0 1; } }
@keyframes write { from { opacity:0; transform:translateY(5px) rotate(4deg); } }
@media(min-width:1600px) { .scene { right:calc((100vw - 1600px)/2); mask-image:linear-gradient(to right,transparent,#000 34% 94%,transparent),linear-gradient(#000 87%,transparent); } }
@media(max-width:1050px) {
  .scene { width:75%; mask-image:linear-gradient(to right,transparent 8%,#000 42%),linear-gradient(#000 87%,transparent); }
  .desk { grid-template-columns:minmax(0,1.52fr) minmax(0,1fr); }
  #popular,.desk :deep(.latest) { padding-block:18px 10px; padding-right:16px; }
  #popular { padding-left:16px; }
  li a { gap:10px; padding:12px 0; }
}
@media(max-width:850px) {
  .scene { width:71%; mask-image:linear-gradient(to right,transparent 14%,#000 50%),linear-gradient(#000 87%,transparent); }
  .hero { min-height:316px; }
  .intro-copy { font-size:15px; }
  .actions a { padding-inline:15px; }
  h1 { font-size:35px; }
  .desk { grid-template-columns:minmax(0,1fr); gap:30px; }
  .desk :deep(ol) { grid-auto-rows:auto; }
  .desk :deep(.heading h2) { font-size:21px; gap:6px; }
}
@media(max-width:670px) {
  .hero { display:flex; flex-direction:column-reverse; }
  .identity { padding:26px 0 0; }
  .scene { position:relative; width:100%; height:clamp(186px,50vw,260px); margin-top:5px; mask-image:linear-gradient(transparent,#000 23% 87%,transparent); }
  .scene img { object-position:87% center; }
  h1 { font-size:clamp(31px,8.8vw,41px); }
  .intro-block { margin:16px 0; }
  .actions a { font-size:14px; height:41px; }
  .heading h2,.pages :deep(.period h2) { font-size:22px; }
  .heading { margin-bottom:12px; }
  .desk { margin-top:16px; }
  .home-contact { flex-direction:column; padding:12px; text-align:center; }
  .home-contact nav { justify-content:center; }
  .home-contact :deep(.postcard) { width:min(100%,310px); }
}
</style>
