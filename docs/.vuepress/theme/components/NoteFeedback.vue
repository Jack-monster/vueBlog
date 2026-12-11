<script setup lang="ts">
import NoteLikeButton from './NoteLikeButton.vue'
defineProps<{ liked: boolean | null, likes: number | null, busy?: boolean, message: string }>()
defineEmits<{ toggle: [] }>()
</script>

<template>
  <section id="note-feedback" aria-labelledby="feedback-title">
    <div><h2 id="feedback-title">这篇笔记对你有帮助吗？</h2></div>
    <NoteLikeButton :liked="liked" :likes="likes" :busy="busy" @toggle="$emit('toggle')" />
    <p class="confirmation" role="status">{{ message }}</p>
  </section>
</template>

<style scoped>
section {
  display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap;
  gap: 16px; margin-top: 48px; padding: 24px;
  background: var(--reading-tint); border-radius: 12px; scroll-margin-top: 112px;
}
h2 { margin: 0; font-size: 20px; font-weight: 600; line-height: 1.3; }
p { margin: 4px 0 0; color: var(--reading-muted); font-size: 14px; }
.note-like { border: 1px solid currentColor; }
.confirmation { flex-basis: 100%; }
.confirmation:empty { margin: 0; height: 0; }
</style>
