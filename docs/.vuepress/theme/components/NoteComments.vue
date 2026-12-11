<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouteLink } from 'vuepress/client'
import { api, ApiError, json } from '../data/api'
import { notebookPath } from '../data/workspace'

interface Comment {
  id: number
  name: string
  body: string
  createdAt: string
  slug?: string
  title?: string
}
interface CommentPage {
  items: Comment[]
  nextCursor: number | null
}

const props = defineProps<{ slug?: string }>()
const admin = computed(() => props.slug === undefined)
const endpoint = computed(() => props.slug === undefined
  ? '/admin/comments'
  : '/public/notes/' + encodeURIComponent(props.slug) + '/comments')

const comments = ref<Comment[]>([])
const next = ref<number | null>(null)
const loading = ref(false)
const loaded = ref(false)
const listError = ref('')
const retryCursor = ref<number>()
const actionError = ref('')
const feedback = ref('')
const name = ref('')
const body = ref('')
const posting = ref(false)
const deleting = ref<number | null>(null)
const errorMessage = (error: unknown) => error instanceof ApiError ? error.message : '操作失败，请重试。'
const formatTime = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai', dateStyle: 'medium', timeStyle: 'short',
})

async function load(before?: number) {
  if (loading.value) return
  loading.value = true
  listError.value = ''
  retryCursor.value = before
  try {
    const result = await api<CommentPage>(endpoint.value + (before === undefined ? '' : '?before=' + before))
    comments.value = before === undefined
      ? result.items
      : [...comments.value, ...result.items]
    next.value = result.nextCursor
    loaded.value = true
  } catch (error) {
    listError.value = errorMessage(error)
  } finally {
    loading.value = false
  }
}
onMounted(() => void load())

async function publish() {
  if (posting.value || loading.value || !body.value.trim()) return
  posting.value = true
  actionError.value = feedback.value = ''
  try {
    await api<Comment>(endpoint.value, json('POST', { name: name.value, body: body.value }))
    body.value = ''
    await load()
    feedback.value = '评论已发布。'
  } catch (error) {
    actionError.value = errorMessage(error)
  } finally {
    posting.value = false
  }
}

async function remove(id: number) {
  if (deleting.value !== null || loading.value || !window.confirm('确定删除这条评论？')) return
  deleting.value = id
  actionError.value = feedback.value = ''
  try {
    await api<void>('/admin/comments/' + id, { method: 'DELETE' })
    comments.value = comments.value.filter(comment => comment.id !== id)
    feedback.value = '评论已删除。'
  } catch (error) {
    actionError.value = errorMessage(error)
  } finally {
    deleting.value = null
  }
}
</script>

<template>
  <section class="journal-sheet comments" :aria-label="admin ? '评论管理' : '评论'">
    <h2 v-if="!admin">评论</h2>
    <form v-if="!admin" class="comment-form" @submit.prevent="publish">
      <label>昵称（选填）<input v-model="name" type="text" :disabled="posting" /></label>
      <label>评论（最多 1000 字）
        <textarea v-model="body" rows="4" required :disabled="posting" />
      </label>
      <button class="journal-button" :disabled="posting || loading || !body.trim()">发表评论</button>
    </form>
    <p v-if="actionError" role="alert">{{ actionError }}</p>
    <p v-if="feedback" role="status">{{ feedback }}</p>
    <p v-if="listError" role="alert">
      {{ listError }}
      <button type="button" class="journal-button"  :disabled="posting || deleting !== null" @click="load(retryCursor)">重试</button>
    </p>
    <p v-else-if="loading && !loaded" role="status">正在加载评论…</p>
    <p v-else-if="loaded && !comments.length && next === null">暂无评论。</p>
    <ul v-if="comments.length" class="comment-list">
      <li v-for="comment in comments" :key="comment.id">
        <header>
          <strong>{{ comment.name }}</strong>
          <time :datetime="comment.createdAt">{{ formatTime.format(new Date(comment.createdAt)) }}</time>
        </header>
        <RouteLink v-if="admin && comment.slug" :to="notebookPath(comment.slug)">{{ comment.title }}</RouteLink>
        <p class="comment-body">{{ comment.body }}</p>
        <button v-if="admin" type="button" class="journal-button" :aria-label="'删除评论 #' + comment.id"
          :disabled="loading || deleting !== null" @click="remove(comment.id)">删除</button>
      </li>
    </ul>
    <button v-if="next !== null && !listError" type="button" class="journal-button"
      :disabled="loading || posting || deleting !== null" @click="load(next)">加载更早的评论</button>
  </section>
</template>

<style scoped>
.comments { margin-top: 24px; }
.comment-form { display: grid; gap: 12px; }
.comment-form label { display: grid; gap: 5px; }
.comment-form input, .comment-form textarea {
  background: var(--journal-wash);
  color: inherit;
  border: 1px solid var(--journal-edge);
  border-radius: 4px;
  padding: 8px 10px;
  width: 100%;
}
.comment-form input { max-width: 24rem; }
.comment-form textarea { resize: vertical; }
.comment-form button { justify-self: start; }
.comment-list { list-style: none; margin: 18px 0; padding: 0; }
.comment-list li { padding: 14px 0; border-top: 1px solid var(--journal-edge); }
.comment-list header { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 14px; }
.comment-list time { color: var(--journal-muted); font-size: .85em; }
.comment-body { white-space: pre-wrap; overflow-wrap: anywhere; margin: 8px 0; }
</style>
