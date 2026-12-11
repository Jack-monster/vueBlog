import { computed, onMounted, ref, watch, type Ref } from 'vue'
import { api, json } from './api'
import { refreshPublicSite } from './workspace'

export type NoteStats = { reads: number, likes: number, liked: boolean }
export type NoteMetrics = { reads: number, likes: number, daily: Record<string, number> }
const noteKey = (path: string) => '?path=' + encodeURIComponent(path)

export function useNoteStats(path: Ref<string>) {
  const data = ref<NoteStats>()
  const pending = ref(false)
  const message = ref('')
  let revision = 0
  onMounted(() => {
    watch(path, async (value, _, onCleanup) => {
      const current = ++revision
      const controller = new AbortController()
      onCleanup(() => controller.abort())
      data.value = undefined
      pending.value = false
      message.value = ''
      if (!value) return
      try {
        const result = await api<NoteStats>('/public/note-reads', { ...json('POST', { path:value }), signal:controller.signal })
        if (revision === current) data.value = result
      } catch {
        if (!controller.signal.aborted) message.value = '阅读统计暂不可用。'
      }
    }, { immediate: true })
  })
  async function toggle() {
    if (!path.value || !data.value || pending.value) return
    const current = revision
    pending.value = true
    try {
      const result = await api<NoteStats>('/public/note-like', json('PUT', { path:path.value, liked:!data.value.liked }))
      if (revision !== current) return
      data.value = result
      message.value = result.liked ? '已点赞，谢谢反馈。' : '已取消点赞。'
      void refreshPublicSite()
    } catch {
      if (revision === current) message.value = '点赞更新失败，请重试。'
    } finally {
      if (revision === current) pending.value = false
    }
  }
  return {
    reads:computed(() => data.value?.reads ?? null), likes:computed(() => data.value?.likes ?? null),
    liked:computed(() => data.value?.liked ?? null), pending, message, toggle,
  }
}

export function loadNoteMetrics(path: string, signal?: AbortSignal) {
  return api<NoteMetrics>('/admin/note-metrics' + noteKey(path), { signal })
}
