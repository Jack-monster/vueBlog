<script setup lang="ts">
import JournalIcon from "./JournalIcon.vue"
import { computed, ref } from 'vue'
import { RouteLink } from 'vuepress/client'
import PublicDataStatus from './PublicDataStatus.vue'
import { siteState, usePublicNotes, usePublicSite } from '../data/workspace'
import ProjectList from './ProjectList.vue'
import DeskPostcard from '../home/DeskPostcard.vue'
import RecentBranches from '../home/RecentBranches.vue'
import { vReveal } from '../home/reveal'
import ActivityCalendar from '../home/ActivityCalendar.vue'
import { homeData } from '../data/home'

const publications = usePublicNotes()
const workspace = usePublicSite()
const profile = computed(() => workspace.value.profile)
const introLines = computed(() => [
  `在 ${profile.value.internship.company} 做 Android 开发实习。`,
  profile.value.role === homeData.profile.role ? '我写 Java，也记遥控器的焦点分发和 Spring AI 的流式响应。' : profile.value.role,
])
// 西文按词、中文按字排入，以免逐字动效拆散技术名词。
const inkLines = computed(() => introLines.value.map(line => line.match(/TCL TV|Spring AI|[A-Za-z]+|./gu) ?? []))
const introRun = ref(0)
const recent = computed(() => publications.value.slice(0, 4))
const recentPaths = computed(() => new Set(recent.value.map(note => note.path)))
const publicNotes = computed(() => new Map(publications.value.map(note => [note.path, note])))
type PopularNote = { category: string, link: string, title: string, description: string, reads: number, likes: number }
function selectPopular(candidates: unknown): PopularNote[] {
    if (!Array.isArray(candidates)) return []
    const ranked: PopularNote[] = []
    const seen = new Set(recentPaths.value)
    for (const candidate of candidates) {
      if (!candidate || seen.has(candidate.link)) continue
      const note = publicNotes.value.get(candidate.link)
      const { reads, likes } = candidate
      if (!note || !Number.isSafeInteger(reads) || reads < 1 || !Number.isSafeInteger(likes) || likes < 0) continue
      ranked.push({ category: note.series || note.tags[0] || '技术笔记', link: note.path, title: note.title, description: note.summary, reads, likes })
      seen.add(note.path)
      if (ranked.length === 4) break
    }
    return ranked
}
const currentPopular = computed(() => selectPopular(workspace.value.popular))
const showPopular = computed(() => currentPopular.value.length >= 3)
const highlights = computed(() => showPopular.value ? currentPopular.value
  : [...new Set(workspace.value.featured)].flatMap(link => {
      const note = publicNotes.value.get(link)
      return note && !recentPaths.value.has(link) ? [{ link, title:note.title, description:note.summary, category:note.series || note.tags[0] }] : []
    }).slice(0, 4))
</script>

<template>
  <main class="personal-home">
    <section class="hero" aria-labelledby="home-name">
      <div class="identity">
        <RouteLink class="byline" to="/about/" aria-label="了解 Jason 的经历">
          <img class="avatar" :src="profile.avatar" alt="水彩猫咪头像" width="54" height="54">
          <span>{{ profile.school.split(' · ')[0] }}<small>{{ profile.school.split(' · ')[1] }}</small></span>
        </RouteLink>
        <h1 id="home-name">你好，我是 <i>{{ profile.name }}</i>。</h1>
        <div class="intro-block">
          <p class="intro-copy" :key="introRun">
            <span class="visually-hidden">{{ introLines.join('') }}</span>
            <span v-for="(line, row) in inkLines" :key="row" class="ink-line" aria-hidden="true"><span
              v-for="(word, index) in line" :key="index" class="ink-word" :class="{ marked: word === profile.internship.company }"
              :style="{ '--delay': (row * inkLines[0].length + index) * 34 + 140 + 'ms' }">{{ word }}</span></span>
          </p>
          <button type="button" class="replay" aria-label="重播自我介绍" title="重播自我介绍" @click="introRun++"><JournalIcon name="refresh" /></button>
        </div>
        <div class="actions">
          <RouteLink class="primary" to="/notebook/"><JournalIcon name="book" /> 阅读笔记</RouteLink>
          <a class="secondary" href="#projects"><JournalIcon name="folder" /> 查看项目</a>
          <a class="github" :href="profile.github">GitHub <JournalIcon name="arrow-up-right" /></a>
        </div>
      </div>
      <div class="photo-page"><DeskPostcard /></div>
    </section>

    <section class="activity" aria-label="创作活跃">
      <header v-reveal class="heading"><h2>最近发布</h2><RouteLink to="/blog/">全部笔记 <JournalIcon name="arrow-right" /></RouteLink></header>
      <RecentBranches :notes="recent" />
      <ActivityCalendar v-reveal :notes="publications" />
    </section>

    <section v-if="highlights.length" id="popular" class="home-section" aria-labelledby="highlights-title">
      <header v-reveal class="heading"><h2 id="highlights-title">{{ showPopular ? '热门笔记' : '精选笔记' }}</h2><small>{{ showPopular ? '近 30 天' : '由站长选取' }}</small></header>
      <div class="highlights" :class="{ ranked: showPopular }">
        <RouteLink v-for="(note, index) in highlights" :key="note.link" v-reveal class="highlight-row" :style="{ '--step': index }" :to="note.link">
          <div><small v-if="'category' in note" class="category">{{ note.category }}</small><h3>{{ note.title }}</h3><p>{{ note.description }}</p></div>
          <small v-if="'reads' in note">阅读 {{ note.reads.toLocaleString('zh-CN') }} · 点赞 {{ note.likes }}</small>
          <JournalIcon v-else name="arrow-up-right" />
        </RouteLink>
      </div>
    </section>

    <section id="projects" class="home-section" aria-labelledby="projects-title">
      <header v-reveal class="heading"><h2 id="projects-title">精选项目</h2><RouteLink to="/projects/">全部项目 <JournalIcon name="arrow-right" /></RouteLink></header>
      <ProjectList featured />
    </section>
    <footer id="about" v-reveal class="home-contact">
      <div class="signature"><img :src="profile.avatar" alt="" width="48" height="48"><p><i>{{ profile.name }}</i><small>{{ profile.school.split(' · ')[0] }}</small></p></div>
      <nav aria-label="联系方式"><a :href="profile.github">GitHub <JournalIcon name="arrow-up-right" /></a><a :href="'mailto:' + profile.email"><JournalIcon name="mail" /> 写邮件</a></nav>
    </footer>
  </main>
</template>

<style scoped>
.personal-home {
  --paper:#f6f0e4; --serif:"Songti SC","Noto Serif CJK SC","Source Han Serif SC",Georgia,serif; --script:"Kaiti SC",KaiTi,"STKaiti",var(--serif); --surface:var(--vp-c-bg); --ink:var(--vp-c-text-1); --muted:var(--vp-c-text-2);
  --brand:var(--vp-c-brand-1); --accent:#866538; --line:#dcd4c4;
  --zero:#e8e2d3; --one:#cbcfab; --two:#9ca879; --three:#748357; --four:#40593e;
  --mono:ui-monospace,Menlo,Consolas,monospace;
  width:min(920px,calc(100% - 64px)); margin:auto; color:var(--ink);
}
.personal-home :is(h1,h2,h3,p) { margin:0; padding:0; border:0; }
.personal-home h2,.activity :deep(h2) { font-size:24px; line-height:1.4; font-weight:650; }
.personal-home a { color:var(--brand); text-decoration:none; }
.hero {
  position:relative; isolation:isolate; display:grid; grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);
  margin-top:clamp(18px,3vw,38px); border:1px solid #d6c9b0; border-radius:4px 10px 9px 3px;
  background:#faf5e9; box-shadow:0 2px #eee6d7,0 3px #b9ad91,0 5px #e6ddc9,0 7px #738168,1px 12px 15px -12px #403c2b;
}
.hero::before {
  content:""; position:absolute; inset:0 auto 0 0; width:8px; border-radius:3px 0 0 3px;
  background:repeating-linear-gradient(43deg,#8f9b80 0 1px,#7f8d71 1px 3px);
  border-right:1px solid #707856;
}
.identity { align-self:center; min-width:0; padding:clamp(21px,3.2vw,40px) clamp(16px,2.7vw,34px) clamp(22px,3.3vw,40px) clamp(24px,3.7vw,44px); }
.identity .byline { display:inline-flex; align-items:center; gap:13px; color:#5d604e; font:600 13px/1.6 var(--serif); }
.byline small { display:block; color:#756d59; font:12px/1.5 var(--script); }
.avatar { width:50px; height:53px; object-fit:cover; padding:3px; background:#fffcf3; border:1px dashed #cbbda3; transform:rotate(-5deg); box-shadow:1px 2px 3px #705a3429; }
.identity h1 i { color:#465d43; font-weight:500; }
.identity h1 { margin:14px 0 12px; font:500 clamp(30px,4vw,48px)/1.2 Georgia,"Songti SC",serif; color:#363c31; letter-spacing:-.045em; }
.photo-page {
  min-width:0; position:relative; display:grid; place-items:center; align-self:stretch;
  padding:clamp(14px,2.5vw,28px); border-radius:0 10px 8px 0;
  background:linear-gradient(90deg,#a99a7b36,transparent 5%,#fff8e300 96%,#c4ac8830),
    repeating-linear-gradient(0deg,transparent 0 15px,#b9a88225 15px 16px),
    repeating-linear-gradient(90deg,transparent 0 15px,#b9a88225 15px 16px),#f2ebd9;
  border-left:1px solid #cebfa2;
}
.photo-page :deep(.postcard) { width:min(100%,298px); margin:6px 0; }
.intro-block { display:flex; align-items:flex-end; gap:4px; }
.identity .intro-copy { color:#575b4e; font-size:15px; line-height:1.85; }
.ink-line { display:block; }
.ink-word { display:inline-block; white-space:pre; }
.ink-word.marked { position:relative; isolation:isolate; color:var(--ink); }
.marked::after { content:""; position:absolute; inset:auto -.08em .32em; height:.3em; z-index:-1; background:#d7dfc8; border-radius:65% 22% 60% 30%; transform:rotate(-2deg); transform-origin:left; }
.visually-hidden { position:absolute; overflow:hidden; width:1px; height:1px; clip-path:inset(50%); }
.replay { color:#746b56; font:18px/1 Georgia,serif; padding:6px; }
.actions,.home-contact nav { display:flex; flex-wrap:wrap; align-items:center; gap:12px; }
.actions { margin-top:16px; gap:10px; }
.actions a,.heading a,.home-contact a { display:inline-flex; gap:7px; align-items:center; min-height:44px; font-size:15px; }
.actions .primary,.actions .secondary { font:600 16px var(--serif); padding:0 16px; border:1px solid #cac1ad; border-radius:4px 8px 5px 4px; box-shadow:0 2px 0 #d7cdb9; }
.actions .primary { background:linear-gradient(#e9e8d7,#dedfc9); border-color:#b7b9a0; color:#414a35; box-shadow:inset 0 1px #fcfaef,0 2px 0 #bbbba3; }
.actions .secondary { background:#f5f0e3; color:#56432d; }
.actions .github { font:italic 16px Georgia,serif; color:#675c49; padding-inline:3px; }
@media(prefers-reduced-motion:no-preference) {
  .avatar,.identity h1,.actions { animation:arrive .55s cubic-bezier(.22,.8,.34,1) backwards; }
  .ink-word { animation:ink-in .42s cubic-bezier(.2,.8,.25,1) var(--delay) backwards; }
  .marked::after { animation:pencil-stroke .65s ease-out .72s backwards; }
  .actions { animation-delay:.32s; }
  .highlight-row,.actions a { transition:transform .2s ease,box-shadow .2s ease; }
  .actions a:hover,.highlight-row:hover { transform:translateY(-2px); }
}
@media(prefers-reduced-motion:no-preference) {
  .actions :is(.primary,.secondary):active { transform:translateY(2px); box-shadow:inset 0 1px 2px #75674733; }
  .home-contact::after { transform-origin:center top; transition:transform .35s ease, filter .35s; }
  .home-contact:focus-within::after,.home-contact:hover::after { transform:perspective(600px) rotateX(12deg); filter:drop-shadow(0 2px 1px #826d4833); }
}
@media screen and (prefers-reduced-motion:no-preference) {
  .photo-page { transform-origin:left center; animation:open-spread .78s cubic-bezier(.18,.72,.21,1) backwards; }
  .photo-page :deep(.postcard) { animation:place-photo .65s ease-out .14s backwards; }
  .heading,.highlight-row,.home-contact,.activity :deep(.calendar) { --entry-delay:0ms; }
  .highlight-row { --entry-delay:calc(var(--step) * 100ms); }
  :is(.heading,.highlight-row,.home-contact)[data-reveal="waiting"],.activity :deep(.calendar[data-reveal="waiting"]) { opacity:0; }
  :is(.heading,.highlight-row,.home-contact)[data-reveal="shown"],.activity :deep(.calendar[data-reveal="shown"]) {
    animation:place-on-page .52s cubic-bezier(.2,.75,.25,1) var(--entry-delay) backwards;
  }
  .highlight-row { --entry-tilt:-1deg; }
  .highlight-row:nth-child(even) { --entry-tilt:1deg; }
  .highlight-row[data-reveal="shown"]::before { transform-origin:top; animation:set-bookmark .42s ease-out calc(var(--entry-delay) + 150ms) backwards; }
  .home-contact { --entry-tilt:-.65deg; --entry-x:-8px; }
  .home-contact[data-reveal="shown"] .signature img { animation:stamp-letter .42s ease-out .17s backwards; }
  .heading { position:relative; }
  .heading[data-reveal="shown"] { border-bottom-color:transparent; }
  .heading::after { content:""; position:absolute; inset:auto 0 -1px; height:1px; background:var(--line); transform-origin:left; }
  .heading[data-reveal="shown"]::after { animation:rule-in .58s ease-out backwards; }
  :is(.heading,.highlight-row,.home-contact)[data-reveal]:focus-within,.activity :deep(.calendar[data-reveal]:focus-within) { animation:none; opacity:1; }
}
@keyframes open-spread { from { transform:perspective(1100px) rotateY(-12deg); } }
@keyframes place-photo {
  from { translate:0 -13px; rotate:-3deg; opacity:.25; }
  70% { translate:0 1px; rotate:.55deg; }
}
@keyframes place-on-page { from { opacity:0; translate:var(--entry-x,0) 10px; rotate:var(--entry-tilt,0deg); } }
@keyframes set-bookmark { from { scale:1 .2; } 70% { scale:1 1.08; } }
@keyframes stamp-letter { from { opacity:.4; scale:1.09; } 65% { scale:.97; } }
@keyframes rule-in { from { scale:0 1; } }
@keyframes pencil-stroke { from { transform:rotate(-2deg) scaleX(0); } }
@keyframes arrive { from { opacity:0; transform:translateY(10px); } }
@keyframes ink-in { from { opacity:0; transform:translateY(.35em) rotate(3deg); } }
.heading,.home-contact { display:flex; align-items:center; justify-content:space-between; gap:16px; }
.heading { margin-bottom:15px; }
.heading a { color:#795b36; font:500 16px var(--script); text-underline-offset:5px; }
.activity { margin-top:22px; }
.heading h2,.calendar-title h2 { font-family:Georgia,"Songti SC","Noto Serif CJK SC",serif; }
.heading { border-bottom:1px solid var(--line); padding-bottom:8px; } .activity .heading,.home-section { margin-top:48px; }
.category,.heading small { font:13px/1.5 var(--mono); color:var(--muted); }
.highlights { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px 20px; }
.highlight-row { display:flex; position:relative; flex-direction:column; gap:14px; padding:20px 22px 16px; background:linear-gradient(90deg,#d4c9b0 0,#eee5d2 4px,#fffbf1 10px,#fffaf0 92%,#f7efdf); border:1px solid #dfd5bf; border-radius:2px; box-shadow:0 2px #fcf6e8,0 3px #cfc1a7,0 5px #f5efdf,0 6px #d5c8b1,2px 10px 12px -8px #6a563888; transform-origin:8px center; }
.highlight-row::before { content:""; position:absolute; right:18px; top:-1px; width:11px; height:21px; background:#a9b498; clip-path:polygon(0 0,100% 0,100% 100%,50% 77%,0 100%); }
.highlight-row::after { content:""; position:absolute; right:-1px; bottom:-1px; width:19px; height:19px; background:linear-gradient(135deg,#f7efdd 38%,#dfd2b6 49%,#f8f1e1 55%,var(--surface) 57%); transform-origin:right bottom; }
@media(prefers-reduced-motion:no-preference) {
  .highlight-row::after,.highlight-row::before { transition:transform .32s ease; }
  .highlights .highlight-row:is(:hover,:focus-visible) { transform:perspective(850px) rotateY(-3deg) translateY(-3px); box-shadow:0 2px #fff9ed,0 4px #d7cab1,3px 11px 14px -6px #68553b66; }
  .highlight-row:is(:hover,:focus-visible)::after { transform:scale(1.65); }
  .highlight-row:is(:hover,:focus-visible)::before { transform:scaleY(1.28); transform-origin:top; }
}
.highlight-row:nth-child(even)::before { background:#c69d72; }
.highlight-row .category { color:#795f3e; font:14px/1.6 var(--script); }
.highlight-row h3 { margin-top:7px; color:#373b30; font:600 20px/1.5 var(--serif); }
.highlight-row p { margin-top:7px; color:#676052; font-size:14px; line-height:1.8; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
.highlight-row > small { margin-top:auto; padding-top:8px; border-top:1px dotted #cec2ad; color:#746b5d; font:12px/1.6 var(--mono); }
.home-contact {
  position:relative; isolation:isolate; padding:30px 34px; margin:58px 0 0; color:#554c3d;
  border:1px solid #d8cbb3; border-radius:3px; background:#f2ebdb;
  box-shadow:inset 0 1px #fffaf0,0 2px #dfd2ba,1px 7px 11px -6px #745b3990;
}
.home-contact::before { content:""; position:absolute; inset:0 0 auto; height:5px; background:repeating-linear-gradient(125deg,#a97b65 0 11px,#f0e9d9 11px 22px,#869486 22px 33px,#f0e9d9 33px 44px); opacity:.65; }
.home-contact::after { content:""; pointer-events:none; position:absolute; inset:6px 16% 0; z-index:-1; background:linear-gradient(155deg,transparent 49%,#bba98b60 50%,transparent 51%) left/50% 100% no-repeat,linear-gradient(205deg,transparent 49%,#bba98b60 50%,transparent 51%) right/50% 100% no-repeat; }
.home-contact nav { padding-left:10px; }
.signature { display:flex; align-items:center; gap:14px; }
.signature img { width:60px; height:66px; padding:4px; object-fit:cover; outline:1px dashed #b7a78b; outline-offset:-3px; background:#fff9e9; border:3px dotted #d3c7ae; border-radius:1px; transform:rotate(-5deg); box-shadow:0 1px 3px #654f312b; }
.signature i,.signature small { display:block; }
.signature i { font:italic 27px Georgia,serif; }
.signature small { margin-top:3px; font:14px var(--script); }
.home-contact a { color:#664f32; font:16px var(--script); }
.home-section,.home-contact { scroll-margin-top:88px; }
@media(hover:hover){.actions a:hover,.heading a:hover,.projects a:hover {text-decoration:underline;}}
@media(max-width:767px){
  .personal-home { width:calc(100% - 40px); padding-top:14px; }
  .hero { margin-top:4px; grid-template-columns:minmax(0,1.22fr) minmax(0,.87fr); }
  .identity { padding:20px 12px 20px 23px; }
  .identity h1 { margin:12px 0 8px; }
  .identity .intro-copy { font-size:14px; }
  .actions .github { font-size:14px; }
  .highlights { grid-template-columns:1fr; }

  .heading {gap:8px;} .activity .heading,.home-section,.home-contact {margin-top:32px;} .home-contact {flex-wrap:wrap; padding:18px;} .actions {gap:8px;} .actions :is(.primary,.secondary) {padding-inline:11px;}
}
@media(max-width:559px) {
  .personal-home { width:calc(100% - 30px); }
  .hero { display:flex; flex-direction:column; }
  .identity { width:100%; box-sizing:border-box; padding:18px 16px 14px 24px; }
  .identity .byline { gap:9px; }
  .avatar { width:38px; height:40px; }
  .identity h1 { font-size:32px; }
  .actions { margin-top:11px; }
  .photo-page {
    border:0; border-top:1px dashed #c9bda2; margin-left:8px; padding:10px 14px 12px; border-radius:0 0 8px;
  }
  .photo-page :deep(.postcard) { width:100%; margin:0; }
}
@media(max-width:360px) {
  .actions { gap:7px; }
  .actions :is(.primary,.secondary) { font-size:14px; padding-inline:8px; }
}
:global(html:has(.personal-home)) {
  --vp-c-bg:#faf9f5; --vp-c-bg-soft:#f1f1eb; --vp-c-text-1:#333a35; --vp-c-text-2:#616960;
  --vp-c-brand-1:#406653; --vp-c-brand-soft:#e3ece3; --vp-nav-bg-color:#faf9f5e8;
}
:global(.vp-home-custom:has(.personal-home)) { padding:0; }
:global(.vp-home-custom:has(.personal-home) > .container) { max-width:none; }
:global(.vp-home:has(.personal-home)) { animation:none; }
:global(body:has(.personal-home)::before),:global(body:has(.personal-home)::after) { content:none; }
</style>
