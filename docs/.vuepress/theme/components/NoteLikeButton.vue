<script setup lang="ts">
defineProps<{ liked: boolean | null, likes: number | null, busy?: boolean }>()
defineEmits<{ toggle: [] }>()
</script>

<template>
  <button type="button" class="note-like" :disabled="liked === null || busy" :aria-pressed="liked ?? false"
    :aria-label="(liked ? '取消点赞' : '点赞') + '，当前 ' + (likes ?? '—') + ' 个赞'" @click="$emit('toggle')">
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M20.8 4.9a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.3a5.5 5.5 0 0 0 0-7.8Z" />
    </svg>
    {{ liked ? '已点赞' : '点赞' }} <b>{{ likes ?? '—' }}</b>
  </button>
</template>

<style scoped>
.note-like {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  min-height: 44px; padding: 0 12px; border-radius: 6px;
  color: var(--reading-brand); font-size: 14px; font-weight: 500;
}
svg { stroke: currentColor; stroke-width: 1.6; fill: none; }
b { font-weight: 600; font-variant-numeric: tabular-nums; }
button[aria-pressed="true"] { color: var(--reading-brand); background: var(--reading-paper); box-shadow: inset 0 0 0 1px var(--reading-brand); }
button[aria-pressed="true"] svg { fill: currentColor; }
@media (prefers-reduced-motion: no-preference) {
  button[aria-pressed="true"] svg { animation: note-heart 280ms ease-out; }
  @keyframes note-heart { 50% { transform: scale(1.25); } }
}
</style>
