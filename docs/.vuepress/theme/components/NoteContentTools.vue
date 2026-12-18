<script setup lang="ts">
import JournalIcon from "./JournalIcon.vue"
import { onMounted, onBeforeUnmount, ref, shallowRef } from 'vue'
import { onContentUpdated } from 'vuepress/client'

const marker = ref<HTMLElement>()
const blocks = shallowRef<HTMLElement[]>([])
const feedback = ref(new Map<HTMLElement, string>())
const timers = new Map<HTMLElement, number>()
let content: HTMLElement | null = null

function imageStatus(image: HTMLImageElement, failed: boolean) {
  const placeholder = image.nextElementSibling
  if (failed) {
    if (placeholder?.classList.contains('note-image-message')) return
    const message = document.createElement('span')
    message.className = 'note-image-message'
    message.textContent = image.alt ? '图片未能加载 · ' + image.alt : '图片未能加载'
    image.after(message)
    image.hidden = true
  } else if (placeholder?.classList.contains('note-image-message')) {
    image.hidden = false
    placeholder.remove()
  }
}
function imageEvent(event: Event) {
  if (event.target instanceof HTMLImageElement) imageStatus(event.target, event.type === 'error')
}
function refresh() {
  if (!content) return
  for (const pre of content.querySelectorAll('pre')) {
    if (pre.parentElement?.matches('div[class*="language-"], .code-leaf')) continue
    const wrapper = document.createElement('div')
    wrapper.className = 'code-leaf'
    pre.replaceWith(wrapper)
    wrapper.append(pre)
  }
  blocks.value = [...content.querySelectorAll<HTMLElement>('div[class*="language-"], .code-leaf')].filter(el => el.querySelector(':scope > pre'))
  for (const image of content.querySelectorAll('img')) {
    if (image.complete && image.currentSrc) imageStatus(image, image.naturalWidth === 0)
  }
}
onMounted(() => {
  content = marker.value?.closest('.vp-doc') ?? null
  content?.addEventListener('error', imageEvent, true)
  content?.addEventListener('load', imageEvent, true)
  refresh()
})
onContentUpdated(type => { if (type !== 'beforeUnmount') refresh() })
onBeforeUnmount(() => {
  content?.removeEventListener('error', imageEvent, true)
  content?.removeEventListener('load', imageEvent, true)
  content = null
  timers.forEach(id => clearTimeout(id))
})

async function copy(block: HTMLElement) {
  const pre = block.querySelector(':scope > pre')?.cloneNode(true) as HTMLElement | undefined
  if (!pre) return
  pre.querySelectorAll('.vp-copy-ignore, .diff.remove').forEach(el => el.remove())
  let text = pre.textContent ?? ''
  if (/\blanguage-(?:shellscript|shell|bash|sh|zsh)\b/.test(block.className))
    text = text.replace(/^ *(?:\$|>) /gm, '')
  let result = '已复制'
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    result = '复制失败'
  }
  if (!content) return
  feedback.value.set(block, result)
  clearTimeout(timers.get(block))
  timers.set(block, window.setTimeout(() => {
    feedback.value.delete(block)
    timers.delete(block)
  }, 2200))
}
</script>

<template>
  <span ref="marker" hidden />
  <Teleport v-for="(block, index) in blocks" :key="index" :to="block">
    <button class="note-code-copy" type="button" aria-live="polite" @click="copy(block)">
      <JournalIcon :name="feedback.get(block) === '已复制' ? 'check' : 'copy'" />
      {{ feedback.get(block) ?? '复制代码' }}
    </button>
  </Teleport>
</template>
