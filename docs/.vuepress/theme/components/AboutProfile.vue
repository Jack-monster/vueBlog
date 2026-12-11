<script setup lang="ts">
import JournalIcon from "./JournalIcon.vue"
import PublicDataStatus from './PublicDataStatus.vue'
import { usePublicSite } from '../data/workspace'
import { vReveal } from '../home/reveal'
const workspace = usePublicSite()
</script>

<template>
  <main id="VPContent" class="about-profile journal-page journal-shell">
    <header class="journal-cover profile-spread">
      <div class="profile-copy">
        <img class="portrait" :src="workspace.profile.avatar" alt="Jason 的水彩猫咪头像" width="66" height="66">
        <h1>{{ workspace.profile.name }}</h1>
        <p class="school">{{ workspace.profile.school }}</p>
        <p>{{ workspace.profile.role }}{{ workspace.profile.introduction }}</p>
        <nav class="profile-links" aria-label="联系方式">
          <a :href="workspace.profile.github"><JournalIcon name="code" /> GitHub</a>
          <a :href="'mailto:' + workspace.profile.email"><JournalIcon name="mail" /> 写邮件</a>
        </nav>
      </div>
      <figure class="profile-photo">
        <img src="/workspace/desk.webp" alt="窗边摊开的方格笔记本和钢笔" width="1160" height="773">
      </figure>
    </header>

    <PublicDataStatus />
    <section class="profile-section" aria-labelledby="experience">
      <h2 id="experience">经历</h2>
      <ol class="timeline">
        <li v-for="item in workspace.timeline" :key="item.title" v-reveal>
          <small>{{ item.period }}</small>
          <div><h3>{{ item.title }}</h3><p class="role">{{ item.subtitle }}</p><p>{{ item.description }}</p></div>
        </li>
      </ol>
    </section>

    <section class="profile-section" aria-labelledby="skills">
      <h2 id="skills">技术栈</h2>
      <dl class="toolbox">
        <div v-for="group in workspace.stackGroups" :key="group.title" v-reveal>
          <dt>{{ group.title }}</dt>
          <dd><span v-for="item in group.items" :key="item">{{ item }}</span></dd>
        </div>
      </dl>
    </section>
  </main>
</template>

<style scoped>
.profile-spread { display:grid; grid-template-columns:minmax(0,1.16fr) minmax(0,1fr); align-items:center; gap:clamp(12px,4vw,45px); }
.profile-copy .portrait { object-fit:cover; padding:4px; border:1px solid var(--journal-edge); background:#fffaf0; rotate:-5deg; box-shadow:var(--journal-shadow); }
.profile-copy h1 { margin:10px 0 3px; font:italic 58px/.95 var(--journal-serif); color:var(--journal-green); }
.profile-copy p { margin:8px 0 0; line-height:1.75; }
.profile-copy .school { font-size:14px; font-weight:550; }
.profile-links { display:flex; flex-wrap:wrap; gap:9px; margin-top:15px; }
.profile-links a { display:inline-flex; min-height:40px; align-items:center; gap:5px; padding:5px 11px; border:1px solid #b7b89c; border-radius:4px; background:#e5e7d0; color:#40543b; }
.profile-links a + a { background:#fff8e8; }
.profile-photo { position:relative; margin:0; padding:8px 8px 17px; rotate:2deg; background:#fff9ec; border:1px solid #cdbd9d; box-shadow:1px 7px 15px #56432744; }
.profile-photo img { display:block; width:100%; height:auto; aspect-ratio:1.47; object-fit:cover; }
.profile-photo::before { content:""; position:absolute; z-index:1; top:-7px; left:35%; width:30%; height:17px; background:#d4c59aaf; rotate:-7deg; }
.profile-section { margin-top:36px; }
.profile-section > h2 { margin:0 0 12px; padding-bottom:8px; border-bottom:1px solid var(--journal-edge); font:600 27px/1.3 var(--journal-serif); }
.timeline { list-style:none; margin:0; padding:0; }
.timeline li { display:grid; grid-template-columns:minmax(104px,.28fr) minmax(0,1fr); align-items:start; gap:18px; padding:14px 5px; border-bottom:1px dashed var(--journal-edge); }
.timeline small { display:inline-flex; align-items:center; gap:8px; color:#6d5a3e; font:12px/1.4 ui-monospace,monospace; padding-top:5px; }
.timeline small::before { content:""; width:7px; height:7px; border-radius:50%; background:#8d9a77; flex:none; box-shadow:0 0 0 2px #eee5ce; }
.timeline h3 { margin:0; font:600 21px/1.35 var(--journal-serif); }
.timeline p { margin:4px 0 0; color:var(--journal-muted); }
.timeline .role { color:var(--journal-green); font-size:13px; }
.toolbox { margin:16px 0 0; display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:13px; }
.toolbox > div { padding:12px 14px; border:1px solid #d0c0a1; border-left:4px solid #929f7d; background:linear-gradient(90deg,#f2e8d2,#fffaf0 30%); border-radius:3px; }
.toolbox > div:nth-child(even) { border-left-color:#b68160; }
.toolbox dt { font:600 18px/1.4 var(--journal-serif); }
.toolbox dd { display:flex; flex-wrap:wrap; gap:5px; margin:8px 0 0; }
.toolbox dd span { padding:3px 7px; background:#eee7d5; border-radius:2px; color:#5b5140; font-size:12px; }
@media(max-width:570px) {
  .profile-spread { grid-template-columns:minmax(0,1fr); gap:19px; }
  .profile-copy h1 { font-size:45px; }
  .profile-photo img { aspect-ratio:2.2; }
  .timeline li { grid-template-columns:minmax(0,1fr); gap:6px; }
}
@media(max-width:400px) { .toolbox { grid-template-columns:minmax(0,1fr); } }
@media screen and (prefers-reduced-motion:no-preference) {
  [data-reveal="shown"] { animation:journal-settle .5s ease-out backwards; }
  .profile-photo { animation:photo-slide .6s ease-out backwards; }
}
@keyframes photo-slide { from { opacity:.4; transform:translateY(10px) rotate(-3deg); } }
</style>
