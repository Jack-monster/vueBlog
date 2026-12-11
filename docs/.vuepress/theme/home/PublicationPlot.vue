<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

type Stamp = { date: string, count: number }
const props = defineProps<{ stamps: Stamp[], selected: string }>()
const emit = defineEmits<{ choose: [date: string] }>()
const surface = ref<HTMLButtonElement>()
const sheet = ref<HTMLCanvasElement>()
const overlay = ref<HTMLCanvasElement>()
const focused = ref('')
const rowHeight = 18
const rows = 7
const chartHeight = rows * rowHeight
const height = chartHeight + 28
const last = computed(() => props.stamps.length - 1)
const first = computed(() => props.stamps.findIndex(stamp => stamp.date))
const columns = computed(() => Math.ceil(props.stamps.length / rows))
const active = computed(() => {
  const index = props.stamps.findIndex(stamp => stamp.date && stamp.date === focused.value)
  return index < 0 ? last.value : index
})
const describe = (stamp: Stamp) => stamp.date + ' · 发布 ' + stamp.count + ' 篇'
const label = computed(() => props.stamps[active.value] ? describe(props.stamps[active.value]) : '发布日期')
let width = 0
let pitch = 0
let size = 0
let displayed = -1
let observer: ResizeObserver | undefined
let cursor: CanvasRenderingContext2D | null = null

const centerX = (index: number) => (Math.floor(index / rows) + .5) * pitch
const centerY = (index: number) => (index % rows + .5) * rowHeight

// 指针层独立于纸面，只擦除上一个光标和一行日期说明。
function mark(index: number) {
  if (!cursor || !props.stamps[index]?.date || displayed === index) return
  const radius = size / 2 + 1.5
  if (displayed >= 0) {
    cursor.clearRect(centerX(displayed) - radius - 2, centerY(displayed) - radius - 2, radius * 2 + 4, radius * 2 + 4)
  }
  cursor.strokeRect(centerX(index) - radius, centerY(index) - radius, radius * 2, radius * 2)
  cursor.clearRect(0, chartHeight, width, height - chartHeight)
  cursor.fillText(describe(props.stamps[index]), 1, chartHeight + 16)
  displayed = index
}

function print() {
  const canvas = sheet.value
  const layer = overlay.value
  if (!canvas || !layer || !surface.value || !width || !columns.value) return
  const ctx = canvas.getContext('2d')
  cursor = layer.getContext('2d')
  if (!ctx || !cursor) return
  const scale = window.devicePixelRatio || 1
  canvas.width = layer.width = Math.round(width * scale)
  canvas.height = layer.height = Math.round(height * scale)
  ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
  cursor.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
  cursor.font = '12px ui-monospace, Menlo, monospace'
  cursor.textBaseline = 'middle'
  cursor.fillStyle = '#6d614c'
  cursor.strokeStyle = '#936744'
  cursor.lineWidth = 1.5
  pitch = width / columns.value
  size = Math.min(14, Math.max(3, Math.floor(pitch - 3)))
  const style = getComputedStyle(surface.value)
  const inks = ['--zero', '--one', '--two', '--three', '--four'].map(name => style.getPropertyValue(name).trim())
  for (const [index, stamp] of props.stamps.entries()) {
    if (!stamp.date) continue
    const x = centerX(index) - size / 2
    const y = centerY(index) - size / 2
    ctx.fillStyle = inks[Math.min(4, stamp.count)]
    ctx.fillRect(x, y, size, size)
    if (stamp.count) {
      ctx.fillStyle = '#3d493333'
      ctx.fillRect(x, y + size - 1, size, 1)
    }
  }
  displayed = -1
  mark(active.value)
}

function hit(event: MouseEvent) {
  if (pitch <= 0 || event.offsetY < 0 || event.offsetY >= chartHeight || event.offsetX < 0 || event.offsetX >= width) return -1
  const index = Math.floor(event.offsetX / pitch) * rows + Math.floor(event.offsetY / rowHeight)
  return props.stamps[index]?.date ? index : -1
}
function hover(event: PointerEvent) {
  if (event.pointerType === 'touch') return
  const index = hit(event)
  surface.value?.classList.toggle('over-margin', index < 0)
  mark(index < 0 ? active.value : index)
}
function resetHover() {
  mark(active.value)
}
function choose(event: MouseEvent) {
  const index = event.detail === 0 ? active.value : hit(event)
  const date = props.stamps[index]?.date
  if (date) {
    focused.value = date
    mark(index)
    emit('choose', date)
  }
}
const steps: Record<string, number> = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }
function move(event: KeyboardEvent) {
  let index = active.value
  if (event.key === 'Home') index = first.value
  else if (event.key === 'End') index = last.value
  else if (event.key in steps) index += steps[event.key]
  else return
  event.preventDefault()
  index = Math.min(last.value, Math.max(first.value, index))
  focused.value = props.stamps[index].date
  mark(index)
}
watch(() => props.stamps, print, { flush: 'post' })
watch(() => props.selected, date => {
  if (date) focused.value = date
  resetHover()
})
onMounted(() => {
  observer = new ResizeObserver(([entry]) => {
    width = entry.contentRect.width
    print()
  })
  observer.observe(surface.value!)
  window.addEventListener('resize', refreshScale)
})
function refreshScale() {
  if (sheet.value && sheet.value.width !== Math.round(width * window.devicePixelRatio)) print()
}
onBeforeUnmount(() => {
  observer?.disconnect()
  window.removeEventListener('resize', refreshScale)
})
defineExpose({ focus: () => surface.value?.focus({ preventScroll: true }) })
</script>

<template>
  <button ref="surface" class="stamp-sheet" type="button" :aria-label="label" aria-describedby="publication-keys"
    :aria-expanded="!!selected && selected === stamps[active]?.date" @pointermove="hover" @pointerleave="resetHover"
    @focus="resetHover" @keydown="move" @click="choose">
    <canvas ref="sheet" :style="{ height: height + 'px' }" aria-hidden="true"></canvas>
    <canvas ref="overlay" class="ink-cursor" :style="{ height: height + 'px' }" aria-hidden="true"></canvas>
  </button>
  <span id="publication-keys" class="sr">左右键移动一周，上下键移动一天，回车或空格翻阅当天笔记。</span>
  <span class="sr" role="status">{{ label }}</span>
</template>

<style scoped>
.stamp-sheet { display:block; width:100%; position:relative; border:0; padding:0; background:none; text-align:left; cursor:pointer; touch-action:manipulation; }
.stamp-sheet.over-margin { cursor:default; }
.stamp-sheet canvas { display:block; width:100%; pointer-events:none; }
.ink-cursor { position:absolute; inset:0; }
.stamp-sheet:focus-visible { outline:1px dashed #8e7351; outline-offset:4px; }
.sr { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
</style>
