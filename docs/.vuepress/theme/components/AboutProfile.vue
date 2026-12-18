<script setup lang="ts">
import { computed } from 'vue'
import { RouteLink } from 'vuepress/client'
import '@fontsource/caveat/latin-600.css'
import JournalIcon from './JournalIcon.vue'
import PublicDataStatus from './PublicDataStatus.vue'
import { usePublicSite } from '../data/workspace'
import { projectPath } from '../data/home'
import { vReveal } from '../home/reveal'

const workspace = usePublicSite()
const profile = computed(() => workspace.value.profile)
const tools: Record<string,string> = {
  后端开发:'code', 响应式与通信:'network', 'AI 应用':'cpu', 应用与跨端:'phone', 数据与工程:'db', 安全与认证:'shield',
}
const journey = computed(() => workspace.value.timeline.map(item => ({
  ...item,
  project: workspace.value.projects.find(p => item.projectSlug ? p.slug === item.projectSlug : p.title === item.title),
})))
</script>

<template>
  <main id="VPContent" class="about-profile journal-page">
    <header class="about-cover">
      <div class="panorama">
        <img src="/journal/xian.webp" alt="秋日西安城墙上，背着小书包的猫望向城楼" fetchpriority="high">
        <svg v-for="n in 3" :key="n" viewBox="0 0 32 32" :style="{'--n':n}" aria-hidden="true">
          <path fill="#eeb448" d="M15 25Q14 18 2 12Q4 0 15 4L16 9L18 3Q29 2 30 12Q21 15 15 25"/>
          <path fill="none" stroke="#b27f35" d="M16 31Q14 17 9 9M15 22Q16 16 24 9"/>
        </svg>
      </div>
      <div class="profile-copy">
        <div class="byline">
          <img :src="profile.avatar" alt="" width="78" height="78">
          <h1>关于我 <i>{{ profile.name }}</i></h1>
        </div>
        <p class="school"><JournalIcon name="graduate" />{{ profile.school }}</p>
        <p class="bio">{{ profile.role }}{{ profile.introduction }}</p>
        <nav aria-label="联系方式">
          <a :href="profile.github" target="_blank" rel="noopener"><JournalIcon name="github" /> GitHub <JournalIcon name="arrow-up-right" /></a>
          <a :href="'mailto:' + profile.email"><JournalIcon name="mail" /> 写邮件</a>
        </nav>
      </div>
    </header>

    <div class="spread">
      <PublicDataStatus />
      <section v-if="journey.length" aria-labelledby="experience">
        <h2 id="experience"><JournalIcon name="compass" />我的足迹</h2>
        <ol class="timeline">
          <li v-for="(item,i) in journey" :key="item.title+item.period" v-reveal :style="{ '--step':Math.min(i, 3) }">
            <span class="medal"><JournalIcon :name="item.project ? 'folder' : item.title.includes('TV') ? 'screen' : 'bag'"/></span>
            <time>{{ item.period.replace(/NOW/i, '至今') }}</time>
            <h3>{{ item.title }}</h3>
            <strong>{{ item.subtitle }}</strong>
            <p>{{ item.description }}</p>
            <RouteLink v-if="item.project" :to="projectPath(item.project)">查看项目 <JournalIcon name="arrow-right"/></RouteLink>
          </li>
        </ol>
      </section>

      <section v-if="workspace.stackGroups.length" v-reveal class="notepad" aria-labelledby="skills">
        <div class="binding" aria-hidden="true"><i v-for="n in 9" :key="n"></i></div>
        <h2 id="skills"><img src="/journal/quill.svg" width="32" height="32" alt="">技术栈</h2>
        <dl>
          <div v-for="group in workspace.stackGroups" :key="group.title">
            <dt><JournalIcon :name="tools[group.title] || 'code'"/>{{ group.title }}</dt>
            <dd>{{ group.items.join(' · ') }}</dd>
          </div>
        </dl>
      </section>
    </div>
  </main>
</template>

<style scoped>
.about-cover { position:relative; isolation:isolate; overflow:hidden; min-height:clamp(385px,31vw,475px); display:grid; align-items:center; }
.panorama { position:absolute; inset:0 0 0 auto; z-index:-1; width:min(74%,1170px); mask-image:linear-gradient(to right,transparent 8%,#000 45%),linear-gradient(#000 86%,transparent); mask-composite:intersect; }
.panorama img { width:100%; height:100%; object-fit:cover; object-position:82% center; }
.panorama svg { position:absolute; top:-40px; right:calc(8% * var(--n)); width:19px; }
.profile-copy,.spread { width:var(--frame); margin-inline:auto; }
.profile-copy { padding:40px 0 52px; }
.byline,.school,nav,nav a,h2,dt { display:flex; align-items:center; gap:10px; }
.byline { gap:19px; }
.byline img { object-fit:cover; padding:4px; border:1px solid #d7cdb5; background:#fffdf6; rotate:-6deg; box-shadow:0 2px 0 #dacdb7,0 6px 11px #76552a21; }
h1,h2,h3 { font-family:var(--serif); margin:0; color:var(--ink); }
h1 { font-size:clamp(35px,3.3vw,50px); font-weight:600; }
h1 i { display:inline-block; position:relative; color:var(--pine); font:600 1.44em/.95 Caveat,cursive; rotate:-4deg; }
h1 i::after { content:''; position:absolute; inset:auto 0 -6px 0; height:9px; border-top:4px solid #dfac58; border-radius:50%; rotate:-2deg; }
.school { margin:22px 0 10px; color:#51644a; font-size:15px; font-weight:550; }
.school svg { font-size:21px; }
.bio { max-width:min(38vw,460px); color:#545547; margin:0; font:16px/1.9 var(--vp-font-family-base,system-ui); }
nav { flex-wrap:wrap; margin-top:22px; gap:14px; }
nav a { padding:0 17px; font-size:15px; font-weight:550; min-height:42px; border-radius:9px; color:#fefdf6; border:1px solid #476148; background:linear-gradient(#637f54,#526f49); box-shadow:inset 0 1px #ffffff40,0 2px #395238; }
nav a + a { color:#584e39; border-color:#c6b999; background:linear-gradient(#fffcf3,#f6efde); box-shadow:0 2px #d4c8ac; }
nav a:hover { translate:0 -2px; }
nav a:active { translate:0 2px; box-shadow:none; }
.spread { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.27fr); gap:6%; padding:38px 0 44px; }
.spread :deep(.data-status) { grid-column:1/-1; }
h2 { font-size:26px; font-weight:600; line-height:1.5; }
h2 svg { color:#906036; border-radius:50%; background:#f7e6bf; }
.timeline { margin:23px 0 0; padding:0; list-style:none; }
.timeline li { position:relative; padding:0 0 32px 62px; }
.timeline li:not(:last-child)::before { content:''; position:absolute; inset:26px auto -14px 20px; border-left:2px dashed #cfc3a7; }
.medal { position:absolute; left:0; top:2px; display:grid; place-items:center; width:41px; height:41px; border-radius:50%; background:#e6ebd9; color:#4a6743; font-size:20px; border:1px solid #bbc69f; box-shadow:inset 0 0 0 3px #fff8,0 2px #c9c8aa; }
li:nth-child(even) .medal { color:#936238; background:#f7e8cf; border-color:#dcc299; }
time { font:14px Georgia,serif; letter-spacing:.04em; color:#866543; }
h3 { font-size:23px; line-height:1.45; margin:6px 0; }
li strong { color:var(--pine); font-size:14px; background:linear-gradient(transparent 70%,#e6e9d1 0); font-weight:550; }
li p { color:#655e50; font-size:15px; line-height:1.85; margin:8px 0; }
li a { color:var(--pine); font-size:14px; padding-block:6px; }
li a:hover { text-decoration:underline; }
.notepad { align-self:start; position:relative; margin-top:10px; border:1px solid #d7cbb1; border-radius:5px 9px 8px 4px; background:linear-gradient(#f2e7cd66,transparent 35px),#fffcf3; box-shadow:0 3px #f5eeda,0 4px #cfc2ab,0 7px #eee6d3,0 8px #baa98a,2px 14px 23px -14px #734f2e66; padding:34px 30px 18px; }
.notepad::after { content:''; position:absolute; right:8%; top:0; width:22px; height:60px; background:linear-gradient(90deg,#a3432a,#c36042 20% 80%,#a3432a); clip-path:polygon(0 0,100% 0,100% 100%,50% 81%,0 100%); }
.binding { position:absolute; inset:-10px 12% auto 6%; display:flex; justify-content:space-between; }
.binding i { height:23px; width:7px; background:linear-gradient(90deg,#826445,#d5bd93 30%,#fff2d1 55%,#856447); border:1px solid #95744e; border-radius:5px; box-shadow:1px 2px 2px #5a3b2755; }
.binding i::before { content:''; position:absolute; bottom:-3px; width:11px; height:10px; margin-left:-3px; border-radius:50%; box-shadow:0 1px 1px #856d4e; }
dl { margin:12px 0 0; }
dl>div { display:grid; grid-template-columns:140px 1fr; gap:8px; align-items:baseline; padding:13px 0; border-top:1px dashed #dbd5bf; }
dt { color:#425e46; font-weight:550; font-size:15px; }
dt svg { font-size:18px; }
dl>div:nth-child(3n+2) dt { color:#956139; }
dl>div:nth-child(3n) dt { color:#456777; }
dd { margin:0; font-size:14px; line-height:1.7; color:#5e5b4e; }
@media(prefers-reduced-motion:no-preference){
  nav a { transition:translate .2s; }
  .panorama img { animation:landscape .85s ease-out; }
  .panorama svg { animation:drift 10s ease-in calc(var(--n)*2.8s - 7s) infinite; }
  .profile-copy,.timeline li[data-reveal="shown"],.notepad[data-reveal="shown"] { animation:journal-settle .55s ease-out calc(var(--step,0)*.13s) backwards; }
  .notepad::after { transform-origin:top; transition:transform .4s; }
  .notepad:hover::after { transform:scaleY(1.14); }
}
@keyframes landscape { from { scale:1.04; opacity:.35; } }
@keyframes drift { 0% { transform:rotate(0deg); } 26% { transform:translate(-48px,130px) rotate(170deg); } 55% { opacity:.8; transform:translate(16px,300px) rotate(365deg); } 75%,100% { opacity:0; transform:translate(-80px,450px) rotate(510deg); } }
@media(min-width:1600px) { .panorama { right:calc((100vw - 1600px)/2); mask-image:linear-gradient(to right,transparent,#000 40% 90%,transparent),linear-gradient(#000 85%,transparent); } }
@media(max-width:1050px){
  .bio { max-width:45%; font-size:15px; }
  .panorama { width:70%; mask-image:linear-gradient(to right,transparent 14%,#000 53%),linear-gradient(#000 85%,transparent); }
  .notepad { padding-inline:20px; }
  dl>div { grid-template-columns:1fr; gap:4px; }
  .spread { gap:4%; }
  .byline img { width:62px; height:62px; }
}
@media(max-width:790px){
  .about-cover { display:flex; flex-direction:column-reverse; }
  .panorama { position:relative; width:100%; height:clamp(200px,42vw,310px); mask-image:linear-gradient(transparent,#000 17% 88%,transparent); }
  .panorama img { object-position:90% center; }
  .profile-copy { padding:28px 0 10px; }
  .bio { max-width:none; }
  .spread { grid-template-columns:1fr; gap:12px; padding-top:22px; }
  .byline img { width:52px; height:52px; }
  .school { margin:15px 0 6px; font-size:14px; }
  .timeline li { padding-left:54px; }
  h2 { font-size:23px; }
  h3 { font-size:20px; }
  .notepad { padding:28px 18px 12px; }
}
</style>
