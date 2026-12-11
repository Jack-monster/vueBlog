<script setup lang="ts">
import JournalIcon from "../components/JournalIcon.vue"
import { RouteLink } from 'vuepress/client'
import { vReveal } from './reveal'

defineProps<{ notes: { path: string, title: string, time: string }[] }>()
</script>

<template>
  <ol v-if="notes.length" class="recent-list" role="list" aria-label="按发布日期倒序排列">
    <li v-for="(note, index) in notes" :key="note.path" v-reveal.repeat :style="{ '--step': index }">
      <RouteLink class="recent-row" :to="note.path">
        <span class="tag-face">
          <time :datetime="note.time.slice(0, 10)">{{ note.time.slice(0, 10) }}</time>
          <strong>{{ note.title }}</strong>
          <JournalIcon name="arrow-up-right" class="arrow" />
        </span>
      </RouteLink>
    </li>
  </ol>
  <p v-else>暂无已发布笔记。</p>
</template>

<style scoped>
ol.recent-list {
  --hole:15px; --gap:12px; --swing:1deg; display:grid; gap:var(--gap); list-style:none; margin:0; padding:3px 1px 4px;
}
.recent-list li { position:relative; margin:0; min-width:0; }
.recent-row {
  display:block; position:relative; color:#443c2c; text-decoration:none;
}
.tag-face {
  display:grid; grid-template-columns:94px minmax(0,1fr) auto; align-items:center; gap:16px;
  position:relative; padding:17px 19px 17px 42px; min-height:60px; border-radius:3px 6px 5px 3px;
  border:1px solid #ceba99; transform-origin:calc(var(--hole) + 1px) center; pointer-events:none;
  background:linear-gradient(100deg,#fff9eac9,#fff9e4ae),url('/maple-grain.webp') 50% 25% / 100% auto;
  box-shadow:inset 0 1px #fffcf1,0 2px #cabb9f,1px 4px 6px -4px #755f3e77;
}
li:nth-child(2n) .tag-face { background-position:50% 70%; }
.tag-face::before {
  content:""; position:absolute; left:var(--hole); top:50%; width:10px; height:10px;
  transform:translate(-50%,-50%); border-radius:50%; border:2px solid #a38c5e; background:#625640;
  box-shadow:inset 0 1px 2px #423923,0 0 0 1px #c4b393,0 1px 1px 1px #fff8e5;
}
/* 每一段棉线止于相邻木签的孔心，换行造成的行高差也能衔接。 */
.recent-list li::before,.recent-list li::after {
  content:""; position:absolute; z-index:1; pointer-events:none; left:calc(var(--hole) - .5px); width:3px;
  background:repeating-linear-gradient(36deg,#938665 0 1px,#d8cba8 1.5px 3px);
  box-shadow:1px 0 1px #6a583752;
}
.recent-list li::before { top:calc(0px - var(--gap)); bottom:50%; }
.recent-list li::after { top:50%; bottom:0; }
.recent-list li:first-child::before,.recent-list li:last-child::after { display:none; }
.recent-row time { color:#785f44; font:12px/1.5 var(--mono); }
.recent-row strong { color:#423b2e; font:600 17px/1.5 var(--serif); overflow-wrap:anywhere; }
.arrow { color:#7d6a4c; font:19px Georgia,serif; }
.recent-row:focus-visible { outline:2px solid #776743; outline-offset:3px; }
@media(max-width:700px) {
  .recent-list { --swing:1.35deg; }
  .tag-face { grid-template-columns:minmax(0,1fr) auto; gap:3px 9px; padding:10px 13px 11px 36px; }
  .recent-row time { grid-column:1; }
  .recent-row strong { grid-column:1; }
  .arrow { grid-column:2; grid-row:1 / 3; }
}
@media screen and (prefers-reduced-motion:no-preference) {
  li { --start:calc(var(--step) * 170ms); }
  li[data-reveal="waiting"] .tag-face { opacity:0; }
  li[data-reveal="waiting"]::before,li[data-reveal="waiting"]::after { scale:1 0; }
  li[data-reveal="shown"] .tag-face { animation:hang .72s ease-out var(--start) backwards; }
  li[data-reveal="shown"]::before,li[data-reveal="shown"]::after {
    transform-origin:top; animation:thread-in .23s ease-out var(--start) backwards;
  }
  li[data-reveal="shown"]::after { animation-delay:calc(var(--start) + 130ms); }
  li[data-reveal]:focus-within .tag-face { animation:none; opacity:1; }
  li[data-reveal]:focus-within::before,li[data-reveal]:focus-within::after { animation:none; scale:1; }
  .tag-face { transform:var(--lift,none); transition:transform .42s cubic-bezier(.22,1.5,.48,1); }
  .arrow { transform:var(--nudge,none); transition:transform .22s ease-out; }
  .recent-row::after {
    content:""; position:absolute; inset:auto 2% -5px 14%; height:8px; pointer-events:none; opacity:var(--shadow,0);
    background:radial-gradient(ellipse,#79613d40,transparent 70%); transition:opacity .22s;
  }
  .recent-row:focus-visible { --lift:perspective(1100px) rotateY(2deg) rotateZ(-.55deg); --shadow:1; --nudge:translate(2px,-2px); }
  @media(hover:hover) and (pointer:fine) {
    .recent-row:hover { --lift:perspective(1100px) rotateY(2deg) rotateZ(-.55deg); --shadow:1; --nudge:translate(2px,-2px); }
  }
  .recent-row:active .tag-face { transform:rotateZ(.3deg); transition-duration:80ms; }
  .recent-row:active::after { opacity:0; }
}
@keyframes hang {
  from { rotate:calc(-1 * var(--swing)); translate:-6px -5px; opacity:0; }
  40% { rotate:calc(var(--swing) * .56); translate:0 0; opacity:1; }
  68% { rotate:calc(var(--swing) * -.2); }
  to { rotate:0deg; }
}
@keyframes thread-in { from { scale:1 0; } to { scale:1 1; } }
</style>
