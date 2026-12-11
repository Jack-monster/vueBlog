<script setup lang="ts">
import JournalIcon from "./JournalIcon.vue"
import { computed, nextTick, ref, useId } from 'vue'

const props = defineProps<{ label: string, icon?: string, options: { value: string, label: string }[] }>()
const model = defineModel<string>({ required: true })
const open = ref(false)
const root = ref<HTMLElement>()
const trigger = ref<HTMLButtonElement>()
const menu = ref<HTMLElement>()
const id = useId()
const selected = computed(() => props.options.find(option => option.value === model.value))
const buttons = () => Array.from(root.value?.querySelectorAll<HTMLButtonElement>('[role=option]') ?? [])
let typed = ''
let lastKey = 0

function close(restore = false) {
  open.value = false
  if (restore) trigger.value?.focus()
}
async function show(last = false) {
  open.value = true
  typed = ''
  await nextTick()
  if (menu.value && trigger.value) {
    const box = menu.value.getBoundingClientRect()
    const anchor = trigger.value.getBoundingClientRect()
    const viewport = document.documentElement.clientWidth
    const offset = Math.min(0, viewport - 12 - box.right) + Math.max(0, 12 - box.left)
    menu.value.style.translate = offset + 'px'
    if (box.bottom > window.innerHeight - 12 && anchor.top > window.innerHeight - anchor.bottom) {
      menu.value.classList.add('above')
      menu.value.style.maxHeight = Math.min(260, anchor.top - 12) + 'px'
    } else {
      menu.value.style.maxHeight = Math.max(100, Math.min(260, window.innerHeight - anchor.bottom - 12)) + 'px'
    }
  }
  const options = buttons()
  const current = props.options.findIndex(option => option.value === model.value)
  options[current < 0 ? last ? options.length - 1 : 0 : current]?.focus()
}
function choose(value: string) {
  model.value = value
  close(true)
}
function move(event: KeyboardEvent) {
  const options = buttons()
  const current = options.indexOf(document.activeElement as HTMLButtonElement)
  switch (event.key) {
    case 'Escape': close(true); break
    case 'ArrowDown': options[Math.min(current + 1, options.length - 1)]?.focus(); break
    case 'ArrowUp': options[Math.max(0, current - 1)]?.focus(); break
    case 'Home': options[0]?.focus(); break
    case 'End': options.at(-1)?.focus(); break
    default: {
      if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1 || event.key === ' ') return
      const now = Date.now()
      typed = (now - lastKey < 650 ? typed : '') + event.key.toLowerCase()
      lastKey = now
      const match = props.options.findIndex(option => option.label.toLowerCase().startsWith(typed))
      options[match]?.focus()
    }
  }
  event.preventDefault()
}
</script>

<template>
  <div ref="root" class="paper-select" @focusout="event => { if (!root?.contains(event.relatedTarget as Node)) close() }">
    <button ref="trigger" type="button" class="paper-trigger" :aria-label="label + '，' + (selected?.label || '未选择')"
      aria-haspopup="listbox" :aria-expanded="open" :aria-controls="open ? id : undefined"
      @click="open ? close() : show()" @keydown.down.prevent="show()" @keydown.up.prevent="show(true)">
      <JournalIcon v-if="icon" :name="icon" class="control-symbol" /><span class="trigger-label">{{ selected?.label || label }}</span><JournalIcon name="chevron-down" class="chevron" />
    </button>
    <div v-if="open" :id="id" ref="menu" role="listbox" :aria-label="label" class="paper-options" @keydown="move">
      <button v-for="option in options" :key="option.value" type="button" role="option" tabindex="-1"
        :aria-selected="model === option.value" @click="choose(option.value)">
        <span>{{ option.label }}</span><JournalIcon v-if="model === option.value" name="check" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.paper-select { position:relative; min-width:0; max-width:min(100%,36rem); }
.paper-trigger { display:flex; align-items:center; justify-content:space-between; gap:9px; width:100%; min-height:44px; padding:7px 11px; border:1px solid #c9ba9d; border-radius:5px 8px 5px 5px; background:linear-gradient(#fffdf5,#f6edde); box-shadow:inset 0 1px #fffdf8,0 2px #deceb0; color:#493f30; text-align:left; }
.trigger-label { overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }
.trigger-label { flex:1; }
.control-symbol,.chevron { color:#697655; }
.paper-trigger[aria-expanded="true"] .chevron { rotate:180deg; }
.paper-options { position:absolute; top:calc(100% + 5px); z-index:12; width:max-content; min-width:100%; max-width:min(28rem,calc(100vw - 34px)); max-height:260px; overflow:auto; padding:5px; border:1px solid #bdab89; background:#fff9ed; border-radius:5px; box-shadow:0 3px #e0d1b4,0 13px 22px -10px #5c492e77; }
.paper-trigger[aria-expanded="true"] { border-color:#8b9876; background:#eef0dd; box-shadow:inset 0 1px #fffcf3; }
.paper-options button { display:flex; width:100%; align-items:center; justify-content:space-between; gap:16px; min-height:38px; padding:6px 10px; text-align:left; border-radius:3px; color:#4e4535; }
.paper-options button:is(:hover,:focus-visible) { background:#eee5d3; outline-offset:-2px; }
.paper-options button[aria-selected="true"] { background:#dfe6cd; color:#3e573c; }
.paper-options.above { top:auto; bottom:calc(100% + 5px); }
</style>
