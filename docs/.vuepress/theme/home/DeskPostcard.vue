<script setup lang="ts">
import JournalIcon from "../components/JournalIcon.vue"
import { ref, nextTick } from 'vue'
import { RouteLink } from 'vuepress/client'

import { homeData } from '../data/home'

const { postcard, profile } = homeData
const flipped = ref(false)
const front = ref<HTMLButtonElement>()
const back = ref<HTMLButtonElement>()
async function flip() {
  flipped.value = !flipped.value
  await nextTick()
  ;(flipped.value ? back : front).value?.focus({ preventScroll: true })
}
function tilt(event: PointerEvent) {
  if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const frame = event.currentTarget as HTMLElement
  const r = frame.getBoundingClientRect()
  frame.style.setProperty('--tilt-x', (0.5 - (event.clientY - r.top) / r.height) * 9 + 'deg')
  frame.style.setProperty('--tilt-y', ((event.clientX - r.left) / r.width - 0.5) * 12 + 'deg')
}
function reset(event: PointerEvent) {
  const frame = event.currentTarget as HTMLElement
  frame.style.removeProperty('--tilt-x')
  frame.style.removeProperty('--tilt-y')
}
</script>
<template>
  <div class="postcard" @pointermove="tilt" @pointerleave="reset">
    <div class="print" :class="{ flipped }">
      <button ref="front" type="button" class="side photo" :inert="flipped" aria-label="翻看书桌明信片背面的留言" @click="flip">
        <img loading="lazy" :src="postcard.image" width="760" height="570" :alt="postcard.alt">
        <span class="caption">{{ postcard.caption }} <small>翻面 <JournalIcon name="refresh" /></small></span>
      </button>
      <div class="side reverse" :inert="!flipped">
        <div class="postmark"><i>致读者</i><button ref="back" type="button" @click="flip">看正面 <JournalIcon name="refresh" /></button></div>
        <p>{{ postcard.message }}</p>
        <div class="signoff"><RouteLink :to="postcard.link">{{ postcard.linkText }} <JournalIcon name="arrow-right" /></RouteLink><i>{{ profile.name }}</i></div>
      </div>
    </div>
  </div>
</template>
<style scoped>
.postcard { width:min(100%,320px); margin:18px auto; perspective:900px; position:relative; container-type:inline-size; }
.print { aspect-ratio:1.16; transform-style:preserve-3d; transform:rotateZ(3deg) rotateX(var(--tilt-x,0deg)) rotateY(var(--tilt-y,0deg)); transition:transform .35s ease-out; }
.print.flipped { transform:rotateZ(-3deg) rotateX(var(--tilt-x,0deg)) rotateY(calc(180deg + var(--tilt-y,0deg))); transition-duration:.55s; }
.side { display:flex; flex-direction:column; position:absolute; inset:0; backface-visibility:hidden; background:#fffaf0; color:#423b32; box-shadow:0 2px 3px #33241024,0 12px 25px -10px #3b301355; border:1px solid #72623b22; }
.photo { padding:10px 10px 0; cursor:pointer; }
.photo img { flex:1; min-height:0; object-fit:cover; width:100%; height:0; }
.caption,.postmark { display:flex; align-items:center; justify-content:space-between; }
.caption { min-height:40px; width:100%; padding:0 4px; font:16px "Kaiti SC",KaiTi,serif; }
.caption small,.postmark { font:12px/1.4 ui-monospace,Menlo,monospace; color:#6a6358; }
.reverse { transform:rotateY(180deg); padding:15px 22px; justify-content:space-between; }
.postmark button,.reverse a { display:inline-flex; align-items:center; gap:4px; min-height:44px; }
.signoff { display:flex; justify-content:space-between; align-items:center; }
.signoff i,.postmark i { font:italic 17px Georgia,serif; }
.reverse p { font:500 clamp(16px,1.7vw,21px)/1.6 "Kaiti SC",KaiTi,serif; }
.reverse a { color:#396354; font-size:14px; text-decoration:underline; text-underline-offset:4px; }
.photo::after { content:""; pointer-events:none; position:absolute; width:30%; height:17px; top:-6px; left:35%; transform:rotate(-5deg);
  background:repeating-linear-gradient(86deg,#cfbd905c 0 1px,#ddceac80 1px 3px),#ede2c7b3;
  clip-path:polygon(2% 0,100% 5%,98% 22%,100% 39%,98% 56%,100% 83%,98% 100%,0 94%,2% 77%,0 58%,2% 36%,0 20%); }
@container(max-width:245px) {
  .print { aspect-ratio:1.04; }
  .side.photo { padding:6px 6px 0; }
  .caption { min-height:31px; font-size:13px; }
  .reverse { padding:9px 12px; }
  .reverse p { font-size:14px; line-height:1.55; }
  .postmark i,.signoff i { font-size:14px; }
}
@media(max-width:559px) {
  .print { aspect-ratio:auto; height:138px; transform:rotateZ(-.8deg) rotateX(var(--tilt-x,0deg)); }
  .print.flipped { transform:rotateZ(.8deg) rotateY(180deg); }
  .photo { padding:5px 5px 0; } .photo img { object-position:50% 57%; }
  .caption { min-height:25px; font-size:14px; }
  .photo::after { left:auto; right:9%; width:18%; height:12px; top:-3px; }
  .reverse { padding:4px 12px; } .reverse p { font-size:14px; line-height:1.45; }
  .postmark i,.signoff i { font-size:15px; }
}
@media(prefers-reduced-motion:reduce){.print,.print.flipped { transition:none; }}
</style>
