<script setup lang="ts">
import { RouteLink } from 'vuepress/client'
import JournalIcon from '../components/JournalIcon.vue'
import type { NoteSummary } from '../data/workspace'
import { vReveal } from './reveal'

defineProps<{ notes: NoteSummary[] }>()
function topic(note: NoteSummary) {
  return note.series || note.tags.slice(0, 3).join(' · ')
}
</script>

<template>
  <section class="latest" aria-label="最近发布">
    <div class="binding" aria-hidden="true"><i v-for="n in 8" :key="n" /></div>
    <header class="heading">
      <h2><img src="/journal/quill.svg" alt="">最近发布</h2>
      <RouteLink to="/blog/">全部笔记 <JournalIcon name="arrow-right" /></RouteLink>
    </header>
    <ol v-if="notes.length" v-reveal class="recent-list" aria-label="按发布日期倒序排列">
      <li v-for="(note,index) in notes" :key="note.path" :style="{ '--step':index }">
        <RouteLink :to="note.path" class="entry">
          <time :datetime="note.time.slice(0,10)">
            <b>{{ note.time.slice(8,10) }}</b>
            <span>{{ note.time.slice(0,7).replace('-', '.') }}</span>
          </time>
          <div class="detail">
            <strong>{{ note.title }}</strong>
            <small>
              <span v-if="note.series || note.tags.length" class="topic"><JournalIcon :name="note.series ? 'folder' : 'tag'" />{{ topic(note) }}</span>
              <span><JournalIcon name="eye" />{{ note.reads }} 阅读</span>
            </small>
          </div>
          <JournalIcon class="arrow" name="arrow-up-right" />
        </RouteLink>
      </li>
    </ol>
    <p v-else>暂无已发布笔记。</p>
  </section>
</template>

<style scoped>
.latest {
  position:relative; min-width:0; padding-left:clamp(32px,3vw,44px);
  background:linear-gradient(90deg,#ebe1cc 0,#faf5e7 16px,#fffdf6 44px,#fffbef);
  border-radius:6px 12px 6px 6px;
}
.binding { position:absolute; inset:9% auto 9% -8px; display:flex; flex-direction:column; justify-content:space-between; pointer-events:none; }
.binding i { position:relative; width:23px; height:6px; border:1px solid #8a6d46; border-radius:5px; background:linear-gradient(#c79d65,#ffecc7 35%,#aa8655 80%); box-shadow:0 2px 2px #62411c45; }
.binding i::after { content:''; position:absolute; right:-3px; top:-3px; border:2px solid #ae946a; width:10px; height:10px; border-radius:50%; background:#685436; z-index:-1; }
.binding { isolation:isolate; }
.heading a { display:flex; gap:7px; align-items:center; font-size:14px; color:#58694b; min-height:35px; }
.heading a:hover { text-decoration:underline; text-underline-offset:4px; }
.recent-list li { display:flex; min-width:0; }
.entry { display:grid; width:100%; min-width:0; align-items:center; grid-template-columns:62px minmax(0,1fr) auto; gap:clamp(12px,1.6vw,24px); padding:15px 4px; position:relative; isolation:isolate; }
.entry::before { content:''; position:absolute; inset:5px -6px; border-radius:6px; z-index:-1; background:linear-gradient(90deg,#f2e8ccaa,#e6ebd88c); transform:scaleX(0); transform-origin:left; opacity:0; }
.entry:is(:hover,:focus-visible)::before { transform:scaleX(1); opacity:1; }
time { text-align:center; font:13px/1.4 Georgia,serif; color:#86684a; font-variant-numeric:tabular-nums; }
time b { display:block; font:italic 30px/1.1 Georgia,serif; color:#a05d32; }
.detail { padding-left:clamp(12px,1.6vw,24px); border-left:1px solid #ddcdb3; min-width:0; }
strong { font:600 clamp(17px,1.32vw,20px)/1.55 var(--serif); color:var(--ink); overflow-wrap:anywhere; }
small { display:flex; align-items:center; gap:16px; margin-top:6px; color:#776a52; font-size:13px; line-height:1.55; }
small span { white-space:nowrap; }
small svg { margin-right:5px; }
.topic { overflow:hidden; text-overflow:ellipsis; color:#586e4d; }
.arrow { color:#857659; font-size:18px; }
.entry:is(:hover,:focus-visible) .arrow { transform:translate(3px,-3px); color:var(--pine); }
@media(prefers-reduced-motion:no-preference) {
  .entry::before { transition:transform .32s ease-out,opacity .22s; }
  .arrow { transition:transform .24s ease-out; }
  ol[data-reveal=shown] li { animation:write-line .46s cubic-bezier(.2,.7,.25,1) calc(var(--step)*105ms) backwards; }
  ol[data-reveal=waiting]:not(:focus-within) li { opacity:0; }
  ol:focus-within li { animation:none!important; }
}
@keyframes write-line { from { opacity:0; transform:translateY(9px); } }
@media(max-width:600px) {
  .latest { padding-left:20px; }
  .binding { left:-6px; }
  .binding i { width:16px; height:5px; }
  .entry { grid-template-columns:46px minmax(0,1fr); gap:9px; padding:15px 0; }
  .detail { padding-left:10px; }
  .arrow { display:none; }
  time { font-size:11px; }
  time b { font-size:24px; }
  strong { font-size:16px; }
  small { font-size:12px; gap:9px; }
  .heading a { font-size:13px; gap:3px; }
}
</style>
