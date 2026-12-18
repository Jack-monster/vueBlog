<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouteLink } from 'vuepress/client'
import JournalDate from '../components/JournalDate.vue'
import JournalIcon from '../components/JournalIcon.vue'
import PublicationPlot from './PublicationPlot.vue'

type Note = { title: string, path: string, time: string }
const props = defineProps<{ notes: Note[] }>()
const dayMs = 86400000
const chinaDate = () => new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10)
const today = ref(chinaDate())
const end = computed(() => Date.parse(today.value + 'T00:00:00Z'))
const visibleDays = ref(365)
const period = computed(() => visibleDays.value === 365 ? '近一年' : '近 ' + visibleDays.value / 7 + ' 周')
const start = computed(() => end.value - (visibleDays.value - 1) * dayMs)
const first = computed(() => start.value - (new Date(start.value).getUTCDay() + 6) % 7 * dayMs)
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10)
const days = computed(() => Array.from({ length: (end.value - first.value) / dayMs + 1 }, (_, i) => {
  const ms = first.value + i * dayMs
  return ms < start.value ? '' : iso(ms)
}))
const months = computed(() => days.value.flatMap((day, i) => day.endsWith('-01')
  ? [{ label: Number(day.slice(5, 7)) + '月', column: Math.floor(i / 7) + 1 }] : []))
const ready = ref(false)
const byDay = computed(() => {
  const groups = new Map<string, Note[]>()
  const earliest = iso(start.value)
  for (const note of props.notes) {
    const day = note.time.slice(0, 10)
    if (day < earliest || day > today.value) continue
    if (!groups.has(day)) groups.set(day, [])
    groups.get(day)!.push(note)
  }
  return groups
})
const count = computed(() => [...byDay.value.values()].reduce((sum, group) => sum + group.length, 0))
const stamps = computed(() => days.value.map(date => ({ date, count: byDay.value.get(date)?.length ?? 0 })))
const selected = ref('')
const box = ref<HTMLElement>()
const plot = ref<InstanceType<typeof PublicationPlot>>()
let observer: ResizeObserver | undefined
function fit(width: number) {
  if (width >= 795) visibleDays.value = 365
  else if (width >= 480) visibleDays.value = 182
  else if (width >= 250) visibleDays.value = 84
  else visibleDays.value = 56
}
watch(start, value => {
  const earliest = iso(value)
  if (selected.value < earliest) selected.value = ''
})
function choose(day: string) {
  if (!day || day < iso(start.value) || day > today.value) return
  selected.value = day
}
function close() {
  if (!selected.value) return
  selected.value = ''
  plot.value?.focus()
}
onMounted(() => {
  today.value = chinaDate()
  if (box.value) {
    observer = new ResizeObserver(([entry]) => {
      fit(entry.contentRect.width)
      ready.value = true
    })
    observer.observe(box.value)
  }
})
onBeforeUnmount(() => observer?.disconnect())

</script>

<template>
  <div ref="box" class="calendar" @keydown.esc="close">
    <div class="calendar-title"><div class="period"><h2><JournalIcon name="calendar" /> 发布活跃</h2><small>{{ period }}</small></div>
      <span class="summary" v-if="ready"><span><b>{{ count }}</b> 篇笔记</span><span><b>{{ byDay.size }}</b> 个活跃日</span></span>
    </div>
    <div v-if="!ready" class="panel-status" role="status">正在整理发布记录…</div>
    <template v-else>
      <div class="plot" aria-label="笔记发布日期">
        <div class="weekdays" aria-hidden="true"><span>一</span><span>三</span><span>五</span><span>日</span></div>
        <div class="plot-body">
          <div class="plot-inner" :style="{ '--weeks': Math.ceil(days.length / 7) }">
            <div class="months" aria-hidden="true"><span v-for="month in months" :key="month.column" :style="{ gridColumn: month.column }">{{ month.label }}</span></div>
            <PublicationPlot ref="plot" :stamps="stamps" :selected="selected" @choose="choose" />
          </div>
        </div>
      </div>

      <div class="calendar-foot">
        <JournalDate compact label="查阅日期" :min="iso(start)" :max="today" v-model="selected" />
        <div class="legend" aria-label="色阶对应发布篇数"><span v-for="level in 5" :key="level"><i :data-level="level-1" />{{ level === 5 ? '4+' : level-1 }}</span></div>
      </div>
      <Transition name="unfold">
        <div v-if="selected" :key="selected" class="day-notes" aria-live="polite">
          <time class="date-stamp" :datetime="selected">
            <small>{{ selected.slice(0, 4) }} · {{ selected.slice(5, 7) }} 月</small>
            <b>{{ selected.slice(8) }}</b>
          </time>
          <div class="slip-text">
            <strong v-if="byDay.has(selected)">当天发布 {{ byDay.get(selected)?.length }} 篇</strong>
            <p v-else>当天没有发布笔记。</p>
            <RouteLink v-for="n in byDay.get(selected)" :key="n.path" :to="n.path">{{ n.title }}</RouteLink>
          </div>
          <button type="button" class="close-day" @click="close">收起</button>
        </div>
      </Transition>
    </template>
  </div>
</template>

<style scoped>
.calendar { position:relative; margin-top:42px; padding:22px clamp(14px,3vw,30px) 12px; border:1px solid #cec3aa; border-radius:7px;
  background:linear-gradient(105deg,#fffaf1ea,#f7f2e4df),url('/maple-grain.webp') center / cover;
  color:#484435; box-shadow:inset 0 1px 1px #fff8ea,inset 0 -3px 2px #997e5740,0 2px 0 #c5b89d,0 8px 11px -7px #73583c88; }
.calendar-title,.calendar-foot,.summary,.period,.legend,.legend span,.calendar-foot .date-field { display:flex; align-items:center; }
.calendar-title,.calendar-foot { justify-content:space-between; gap:10px 16px; flex-wrap:wrap; }
.period { gap:10px; }
.period h2 { font:600 23px/1.4 var(--serif); }
.period small { border-left:1px solid #cabca3; padding-left:10px; font:15px var(--script); color:#786244; }
.summary { gap:12px; color:#685e4c; font-size:13px; }
.summary b { color:#4d533d; font:500 24px Georgia,serif; }
.plot { display:flex; align-items:stretch; gap:8px; margin:16px 0 10px; padding:12px 8px 7px; background:repeating-linear-gradient(0deg,transparent 0 17px,#c7b99d21 17px 18px),#fbf6e8;
  border:1px solid #d0c3a9; border-radius:2px; box-shadow:inset 3px 0 #ece3ce,1px 2px 2px #7b63462e; }
.plot-body { flex:1; min-width:0; }
.plot-inner { padding:0 5px 5px 1px; }
.months { display:grid; grid-template-columns:repeat(var(--weeks),minmax(0,1fr)); }
.months span { min-width:0; justify-self:center; }
.months { height:24px; white-space:nowrap; }

.months,.weekdays,.calendar-foot { font:12px/1.5 var(--mono); color:#756b57; }
.weekdays { padding-top:24px; display:grid; grid-template-rows:repeat(3,36px) 18px; line-height:18px; }
.legend i { background:var(--shade,var(--zero)); border-radius:1px; }
[data-level="1"] { --shade:var(--one); } [data-level="2"] { --shade:var(--two); }
[data-level="3"] { --shade:var(--three); } [data-level="4"] { --shade:var(--four); }

.legend,.legend span,.calendar-foot .date-field { gap:6px; } .legend { gap:12px; } .legend i { width:9px; height:9px; }
.close-day,.panel-status button { min-height:44px; color:var(--brand); }

.calendar-foot { border-top:1px dashed #d7cbb5; padding-top:6px; }
.day-notes {
  display:grid; grid-template-columns:auto minmax(0,1fr) auto; gap:clamp(8px,2vw,16px); align-items:start;
  margin:9px 0 5px; padding:12px; border:1px solid #d2c4a9; border-radius:2px;
  background:repeating-linear-gradient(transparent 0 24px,#ded6c455 24px 25px),#fff9ea;
  box-shadow:1px 3px 4px #6b543129; font-size:14px;
}
.date-stamp { display:grid; align-content:center; gap:2px; padding:5px; color:#915e47; border:1px solid #ae8871; border-radius:2px; text-align:center; transform:rotate(-2deg); }
.date-stamp small { font:10px/1.3 var(--mono); }
.date-stamp b { font:500 27px/1 Georgia,serif; }
.slip-text { align-self:center; color:#554935; }
.day-notes .slip-text p { margin:0; }
@media(prefers-reduced-motion:no-preference) {
  .unfold-enter-active { transition:transform .24s ease-out,opacity .24s; }
  .unfold-enter-from { transform:translateY(-8px); opacity:0; }
  .unfold-enter-active .date-stamp { animation:press-ink .24s ease-out; }
}
@keyframes press-ink { from { opacity:.2; transform:translateY(-3px) scale(1.08) rotate(-4deg); } }
.day-notes a { display:block; padding-top:8px; color:var(--brand); }
.close-day { align-self:center; color:#706149; padding-inline:5px; } .panel-status { padding-block:48px; }
@media(max-width:550px){ .calendar-title { align-items:flex-start; flex-direction:column; gap:8px; } .calendar-foot { gap:0 10px; } }
</style>
