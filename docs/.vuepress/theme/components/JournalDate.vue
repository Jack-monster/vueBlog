<script setup lang="ts">
import JournalIcon from "./JournalIcon.vue"
import { computed, ref, useId } from 'vue'

const props = defineProps<{ label: string, max: string, min?: string, compact?: boolean, readonly?: boolean }>()
const value = defineModel<string>({ required:true })
const id = useId()
const open = ref(false)
const trigger = ref<HTMLButtonElement>()
const month = ref('')
const previous = computed(() => shift(-1))
const next = computed(() => shift(1))
const start = computed(() => new Date(month.value + '-01T00:00:00Z'))
const padding = computed(() => (start.value.getUTCDay() + 6) % 7 || 0)
const days = computed(() => {
  const date = new Date(start.value)
  date.setUTCMonth(date.getUTCMonth() + 1, 0)
  return date.getUTCDate() || 0
})
function shift(delta: number) {
  const date = new Date(start.value)
  if (!Number.isFinite(date.getTime())) return props.max.slice(0, 7)
  date.setUTCMonth(date.getUTCMonth() + delta)
  return date.toISOString().slice(0, 7)
}
function toggle() {
  if (open.value) { open.value = false; return }
  month.value = /^\d{4}-(0[1-9]|1[0-2])-\d{2}$/.test(value.value) ? value.value.slice(0,7) : props.max.slice(0,7)
  open.value = true
}
const dayValue = (day: number) => month.value + '-' + String(day).padStart(2, '0')
function close(restore = false) {
  open.value = false
  if (restore) trigger.value?.focus()
}
</script>

<template>
  <div class="date-field" :class="{ compact }" @keydown.esc.stop="close(true)" @focusout="event => { if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node)) close() }">
    <label v-if="!compact" :for="id">{{ label }}</label>
    <div class="date-line">
      <input v-if="!compact" :id="id" v-model.trim="value" type="text" placeholder="YYYY-MM-DD" pattern="[0-9]{4}-[0-9]{2}-[0-9]{2}" :readonly="readonly">
      <button v-if="!readonly" type="button" ref="trigger" class="date-trigger" aria-label="打开日期面板" :aria-expanded="open" @click="toggle"><JournalIcon name="calendar" /><span v-if="compact">{{ value || label }}</span></button>
    </div>
    <div v-if="open" class="date-panel" role="group" aria-label="日期面板">
      <div class="date-heading">
        <button type="button" aria-label="上个月" :disabled="!!min && previous < min.slice(0,7)" @click="month = previous"><JournalIcon name="chevron-left" /></button>
        <strong aria-live="polite">{{ month.replace('-', ' 年 ') }} 月</strong>
        <button type="button" aria-label="下个月" :disabled="next > max.slice(0, 7)" @click="month = next"><JournalIcon name="chevron-right" /></button>
      </div>
      <div class="day-grid">
        <span v-for="day in '一二三四五六日'" :key="day" aria-hidden="true">{{ day }}</span>
        <i v-for="cell in padding" :key="'space-' + cell"></i>
        <button v-for="day in days" :key="day" type="button" :aria-label="dayValue(day)" :aria-pressed="value === dayValue(day)"
          :disabled="dayValue(day) > max || (!!min && dayValue(day) < min)" @click="value = dayValue(day); close(true)">{{ day }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.date-field { position:relative; min-width:0; }
.date-field label { display:block; margin-bottom:4px; }
.date-line,.date-heading { display:flex; align-items:center; gap:6px; }
.date-line input { width:100%; }
.date-trigger,.date-heading button { flex:none; min-width:42px; min-height:44px; border:1px solid #cdbda2; border-radius:4px; background:#f2ead7; color:#49573d; font-size:20px; }
.date-panel { position:absolute; top:calc(100% + 5px); left:0; z-index:12; width:min(255px,calc(100vw - 64px)); padding:9px; border:1px solid #bdab89; border-radius:5px; background:#fff9ed; box-shadow:0 3px #e0d1b4,0 13px 22px -10px #5c492e77; }
.date-heading { justify-content:space-between; }
.date-heading button { display:grid; place-items:center; min-width:30px; min-height:32px; }
.day-grid { display:grid; grid-template-columns:repeat(7,1fr); gap:2px; margin-top:6px; text-align:center; }
.day-grid :is(span,button) { min-height:30px; align-content:center; font-size:13px; border-radius:3px; }
.day-grid button:is(:hover,:focus-visible),.day-grid button[aria-pressed="true"] { background:#dfe6cd; color:#3e573c; }
.date-panel button:disabled { opacity:.4; cursor:default; }
.compact .date-trigger { display:flex; align-items:center; gap:8px; border:0; background:transparent; font:14px system-ui; }
.compact .date-panel { top:auto; bottom:100%; font:14px system-ui; }
.date-heading svg { width:18px; height:18px; }
</style>
