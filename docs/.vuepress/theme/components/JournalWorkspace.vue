<script setup lang="ts">
import NoteComments from './NoteComments.vue'
import JournalIcon from "./JournalIcon.vue"
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouteLink } from 'vuepress/client'
import JournalSelect from './JournalSelect.vue'
import JournalDate from './JournalDate.vue'
import { blankDraft, imageReferences, importDraft, renderDraft } from '../data/draftMarkdown'
import { ApiError, api, json } from '../data/api'
import { loadNoteMetrics, type NoteMetrics } from '../data/useNoteStats'
import { chinaDay, emptyWorkspace, notebookPath, refreshPublicSite, usePublicNotes, usePublicSite, type Entry, type Workspace } from '../data/workspace'

const site = usePublicSite()
const store = ref<Workspace>(emptyWorkspace)
const password = ref('')
const busy = ref(false)
const sessionKnown = ref(false)
const panels = ['工作台','内容管理','内容表现','项目管理','站点资料','媒体管理','评论管理','操作记录'] as const
const panel = ref<typeof panels[number]>('工作台')
const panelIcons = ['desk', 'book', 'chart', 'folder', 'card', 'image', 'book', 'clock']
const heading = ref<HTMLElement>()
const saved = computed(() => store.value.entries.filter(entry => entry.status !== 'trash'))
const drafts = computed(() => saved.value.filter(entry => entry.status === 'draft' ||
  entry.status === 'published' && JSON.stringify(entry.draft) !== JSON.stringify(entry.published)))
const livePreview = computed(() => renderDraft(draft.value.body, store.value.media))
const expires = ref(0)
const message = ref('')
const draft = ref(blankDraft())
const entryId = ref('')
const stage = ref<'edit' | 'import' | 'preview' | ''>('')
const statusLabels: Record<Entry['status'], string> = { draft:'草稿', published:'已发布', offline:'已下线', trash:'回收站' }
const status = ref('')
const statusOptions = [{ value:'', label:'全部状态' }, ...Object.entries(statusLabels).map(([value,label]) => ({ value,label }))]
const options = (all: string, items: string[]) => [{ value:'', label:all }, ...items.map(value => ({ value, label:value }))]
const query = ref('')
const filterSeries = ref('')
const filterTag = ref('')
const projectIndex = ref(0)
const project = ref<Workspace['projects'][number]>()
const profile = ref<Workspace['profile']>()
const pending = ref<{ label: string, run: () => void }>()
const ranking = computed(() => site.value.popular)
const publicNotes = usePublicNotes()
const statsPath = ref('')
const metrics = ref<NoteMetrics>()
watch([panel, statsPath], async ([current, path], _, onCleanup) => {
  metrics.value = undefined
  if (current !== '内容表现' || !path) return
  const controller = new AbortController()
  onCleanup(() => controller.abort())
  try {
    const data = await loadNoteMetrics(path, controller.signal)
    if (!controller.signal.aborted) metrics.value = data
  } catch (error) {
    if (!controller.signal.aborted) report(error)
  }
})
const trend = computed(() => {
  if (!metrics.value) return []
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(Date.parse(chinaDay()) - (6 - index) * 86400000).toISOString().slice(0,10)
    return { day, count: metrics.value?.daily[day] || 0 }
  })
})
const maxDaily = computed(() => Math.max(1, ...trend.value.map(item => item.count)))
const confirmButton = ref<HTMLButtonElement>()
watch(pending, async action => {
  if (!action) return
  await nextTick()
  confirmButton.value?.focus()
})
let clock: ReturnType<typeof setInterval> | undefined

function clearSession() {
  expires.value = 0
  store.value = emptyWorkspace
  pending.value = undefined
}
function report(error: unknown) {
  if (error instanceof ApiError && error.status === 401 && expires.value) clearSession()
  message.value = error instanceof Error ? error.message : '请求未完成，请重试。'
}
function checkSession() {
  if (expires.value && expires.value <= Date.now()) {
    clearSession()
    message.value = '会话已失效，请重新登录。'
  }
}
async function restoreSession() {
  const session = await api<{ expiresAt: string }>('/admin/session')
  const data = await api<Workspace>('/admin/workspace')
  store.value = data
  expires.value = Date.parse(session.expiresAt)
  checkSession()
}
onMounted(async () => {
  try { await restoreSession() } catch (error) {
    if (!(error instanceof ApiError && error.status === 401)) report(error)
  } finally {
    sessionKnown.value = true
  }
  clock = setInterval(checkSession, 1000)
})
onUnmounted(() => clearInterval(clock))
async function enter() {
  if (!password.value || busy.value) return
  busy.value = true
  message.value = ''
  try {
    await api('/admin/session', json('POST', { password:password.value }))
    password.value = ''
    await restoreSession()
    await nextTick()
    heading.value?.focus({ preventScroll:true })
  } catch (error) { report(error) } finally { busy.value = false }
}
async function exit() {
  if (busy.value) return
  busy.value = true
  try {
    await api('/admin/session', { method:'DELETE' })
    clearSession()
    panel.value = '工作台'
    stage.value = ''
    draft.value = blankDraft()
    entryId.value = ''
    message.value = '已退出登录。'
  } catch (error) { report(error) } finally { busy.value = false }
}
async function mutate(path: string, request: RequestInit, success: string) {
  checkSession()
  if (!expires.value || busy.value) return false
  busy.value = true
  try {
    store.value = await api<Workspace>(path, request)
    message.value = success
    void refreshPublicSite()
    return true
  } catch (error) {
    report(error)
    return false
  } finally { busy.value = false }
}

const series = computed(() => [...new Set(store.value.entries.map(entry => entry.draft.series).filter(Boolean))])
const tags = computed(() => [...new Set(store.value.entries.flatMap(entry => entry.draft.tags.split(/[,，]/).map(tag => tag.trim()).filter(Boolean)))])
const entries = computed(() => store.value.entries.filter(entry =>
  (!status.value || entry.status === status.value) &&
  (!filterSeries.value || entry.draft.series === filterSeries.value) &&
  (!filterTag.value || entry.draft.tags.split(/[,，]/).map(tag => tag.trim()).includes(filterTag.value)) &&
  (entry.draft.title + ' ' + entry.draft.summary).toLowerCase().includes(query.value.trim().toLowerCase())
))
const missing = computed(() => [...new Set(imageReferences(draft.value.body))].filter(name => !store.value.media.some(file => file.name === name)))
const duplicated = computed(() => store.value.entries.some(entry => entry.id !== entryId.value && (entry.draft.slug === draft.value.slug || entry.published?.slug === draft.value.slug))
  || publicNotes.value.some(note => note.path === '/blog/' + draft.value.slug + '/'))

function edit(entry?: Entry) {
  panel.value = '内容管理'
  entryId.value = entry?.id || ''
  draft.value = entry ? { ...entry.draft } : blankDraft()
  stage.value = 'edit'
  message.value = ''
}
async function upload(event: Event) {
  const field = event.target as HTMLInputElement
  const file = field.files?.[0]
  field.value = ''
  if (!file) return
  try {
    if (!/\.md$/i.test(file.name) || file.size > 1024 * 1024) throw new Error('请选择 1 MB 以内的 Markdown 文件。')
    const imported = importDraft(await file.text(), file.name)
    if (!expires.value || expires.value <= Date.now()) return
    edit()
    draft.value = imported
    stage.value = 'import'
  } catch (error) { message.value = (error as Error).message }
}
async function storeNote(publish = false) {
  const snapshot = { ...draft.value, title: draft.value.title.trim(), slug: draft.value.slug.trim() }
  if (!snapshot.title || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(snapshot.slug) || duplicated.value) {
    message.value = '请填写标题和唯一的地址。地址使用小写字母、数字和连字符。'
    return
  }
  if (publish && (!snapshot.body.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(snapshot.date) || !Number.isFinite(Date.parse(snapshot.date)) || new Date(snapshot.date).toISOString().slice(0,10) !== snapshot.date || snapshot.date > chinaDay() || missing.value.length)) {
    message.value = '发布前请填写正文、核对发布日期，并补齐本地图片。'
    return
  }
  const id = entryId.value || crypto.randomUUID()
  entryId.value = id
  const saved = await mutate('/admin/notes/' + encodeURIComponent(id), json('PUT', { draft:snapshot, publish }),
    publish ? '已发布《' + snapshot.title + '》' : '已保存草稿《' + snapshot.title + '》')
  if (saved) {
    draft.value = { ...(store.value.entries.find(entry => entry.id === id)?.draft ?? snapshot) }
    stage.value = 'edit'
  }
}
function changeStatus(entry: Entry, next: Entry['status']) {
  const label = (next === 'offline' ? '下线' : next === 'trash' ? '移入回收站' : '恢复') + '《' + entry.draft.title + '》'
  pending.value = { label, run: () => mutate('/admin/notes/' + encodeURIComponent(entry.id) + '/status', json('PATCH', { from:entry.status, status:next }), label) }
}
function showNotes(next: Entry['status'] | '' = '') {
  status.value = next
  query.value = filterSeries.value = filterTag.value = ''
  stage.value = ''
  switchPanel('内容管理')
}
function switchPanel(next: typeof panels[number]) {
  panel.value = next
  nextTick(() => heading.value?.focus({ preventScroll: true }))
  if (next === '内容表现') {
    if (!statsPath.value) statsPath.value = publicNotes.value[0]?.path || ''
  }
  if (next === '项目管理') loadProject(projectIndex.value)
  if (next === '站点资料') profile.value = JSON.parse(JSON.stringify(store.value.profile))
}
function loadProject(index: number) {
  projectIndex.value = index
  project.value = store.value.projects[index] ? JSON.parse(JSON.stringify(store.value.projects[index])) : undefined
}
async function saveProject(move = 0) {
  if (!project.value?.title.trim()) { message.value = '请填写项目名称。'; return }
  if ((project.value.docsUrl && !/^(https?:\/\/|\/(?!\/))/i.test(project.value.docsUrl)) ||
      (project.value.sourceUrl && !/^https?:\/\//i.test(project.value.sourceUrl))) {
    message.value = '请填写站内文档路径或 HTTP 链接。'
    return
  }
  const edited = JSON.parse(JSON.stringify(project.value))
  const index = projectIndex.value
  const target = Math.max(0, Math.min(store.value.projects.length - 1, index + move))
  if (await mutate('/admin/projects/' + index, json('PUT', { project:edited, position:target }), '已保存项目资料')) loadProject(target)
}
function saveProfile() {
  if (!profile.value?.name.trim() || !/^https?:\/\//i.test(profile.value.github) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.value.email)
    || !/^(https?:\/\/|\/(?!\/))/i.test(profile.value.avatar)) {
    message.value = '请核对姓名、GitHub、邮箱和头像地址。'
    return
  }
  const updated = JSON.parse(JSON.stringify(profile.value))
  void mutate('/admin/profile', json('PUT', updated), '已保存站点资料')
}
async function uploadImage(event: Event) {
  const field = event.target as HTMLInputElement
  const file = field.files?.[0]
  field.value = ''
  if (!file) return
  if (!/^image\/(png|jpeg|webp|gif|avif)$/.test(file.type) || file.size > 1024 * 1024) {
    message.value = '请选择 1 MB 以内的 PNG、JPEG、WebP、GIF 或 AVIF 图片。'
    return
  }
  const body = new FormData()
  body.set('file', file)
  await mutate('/admin/media', { method:'POST', body }, '已添加图片 ' + file.name)
}
function usages(name: string) {
  return store.value.entries.filter(note => imageReferences(note.draft.body).includes(name) || imageReferences(note.published?.body || '').includes(name))
}
function removeImage(name: string) {
  pending.value = { label:'移除图片 ' + name, run:() => mutate('/admin/media?name=' + encodeURIComponent(name),
    { method:'DELETE' }, '已移除图片 ' + name) }
}
function confirmAction() {
  const action = pending.value
  pending.value = undefined
  action?.run()
}
async function exportData() {
  let snapshot: unknown
  try { snapshot = await api('/admin/export') } catch (error) { report(error); return }
  const url = URL.createObjectURL(new Blob([JSON.stringify(snapshot, null, 2)], { type:'application/json' }))
  const download = document.createElement('a')
  download.href = url
  download.download = 'journal-' + chinaDay() + '.json'
  download.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
</script>

<template>
  <main id="VPContent" class="journal-page journal-shell workspace">
    <section v-if="!expires" class="login">
      <div class="login-copy">
        <div class="desk-owner"><img :src="site.profile.avatar" alt="" width="48" height="48"><span>{{ site.profile.name }}</span></div>
        <h1>写作工作台</h1>
        <p>整理草稿、预览正文，把写好的笔记放进公开档案。</p>
        <form class="login-form" @submit.prevent="enter">
          <label>站长密码<input v-model="password" type="password" autocomplete="current-password" required></label>
          <button class="journal-button ink-button" :disabled="busy || !sessionKnown">登录工作台 <JournalIcon name="arrow-right" /></button>
        </form>
      </div>
      <figure class="login-photo"><img src="/workspace/desk.webp" alt="窗光落在摊开的方格笔记本和钢笔上" width="1160" height="773"></figure>
    </section>
    <p v-if="!expires && message" class="notice" role="status">{{ message }}</p>
    <template v-if="expires">
      <div class="desk-layout">
        <aside class="desk-rail">
          <RouteLink to="/" class="desk-owner"><img :src="store.profile.avatar" alt="" width="42" height="42"><span>{{ store.profile.name }} <small>个人博客 <JournalIcon name="arrow-up-right" /></small></span></RouteLink>
          <nav class="workspace-tabs" aria-label="工作台功能">
            <button v-for="(item, index) in panels" :key="item" :aria-pressed="panel === item" @click="switchPanel(item)">
              <JournalIcon :name="panelIcons[index]" />{{ item }}
            </button>
          </nav>
          <button class="rail-exit" @click="exit">退出登录</button>
        </aside>
        <div class="desk-content" :aria-busy="busy">
          <header class="desk-title">
            <h1 ref="heading" tabindex="-1">{{ panel === '工作台' ? '写作工作台' : panel }}</h1>
            <span class="local-label"><i></i> 服务端工作台</span>
          </header>
          <p v-if="message" class="notice" role="status">{{ message }}</p>
      <div v-if="panel === '工作台'" class="dashboard">
        <section class="dashboard-cover">
          <img src="/workspace/desk.webp" alt="" width="1160" height="773">
          <div>
            <h2>开始写作</h2>
            <div class="actions">
              <button class="journal-button ink-button" @click="edit()"><JournalIcon name="pen" /> 新建笔记</button>
              <label class="upload-slip"><JournalIcon name="upload" /> 上传 Markdown<input type="file" accept=".md,text/markdown" @change="upload"></label>
            </div>
          </div>
        </section>
        <div class="register-index" aria-label="内容概览">
          <button type="button" @click="showNotes('draft')"><b>{{ saved.filter(entry => entry.status === 'draft').length }}</b><span><JournalIcon name="pen" /> 草稿</span></button>
          <button type="button" @click="showNotes('published')"><b>{{ saved.filter(entry => entry.status === 'published').length }}</b><span><JournalIcon name="check" /> 已发布</span></button>
          <RouteLink to="/blog/"><b>{{ publicNotes.length }}</b><span><JournalIcon name="book" /> 公开笔记</span></RouteLink>
        </div>
        <div class="desk-trays">
          <section class="journal-sheet draft-tray">
            <h2>继续写作</h2>
            <div v-if="!drafts.length" class="empty-desk">
              <img src="/workspace/blank-page.svg" alt="" width="137" height="83">
              <p>桌上还没有待写的草稿。</p>
              <button class="quiet" @click="edit()">写第一篇笔记 <JournalIcon name="arrow-right" /></button>
            </div>
            <ul v-else class="tray-list">
              <li v-for="entry in drafts.slice(0, 5)" :key="entry.id">
                <button @click="edit(entry)"><time :datetime="entry.draft.date">{{ entry.draft.date }}</time><strong>{{ entry.draft.title }}</strong><JournalIcon name="arrow-up-right" /></button>
              </li>
            </ul>
          </section>
          <section class="journal-sheet publication-tray">
            <h2>最近发布</h2>
            <ul class="tray-list">
              <li v-for="note in publicNotes.slice(0, 3)" :key="note.path">
                <RouteLink :to="note.path"><time :datetime="note.time">{{ note.time.slice(0, 10) }}</time><strong>{{ note.title }}</strong><JournalIcon name="arrow-up-right" /></RouteLink>
              </li>
            </ul>
          </section>
        </div>
      </div>
      <section v-else-if="panel === '内容管理'" class="journal-sheet note-management">
        <div class="actions">
          <button class="journal-button" @click="edit()"><JournalIcon name="pen" /> 新建笔记</button>
          <label class="upload-slip"><JournalIcon name="upload" /> 上传 Markdown<input type="file" accept=".md,text/markdown" @change="upload"></label>
        </div>
        <form v-if="stage" class="editor notebook-editor" @submit.prevent="storeNote()">
          <h2>{{ stage === 'import' ? '确认 Markdown 内容' : stage === 'preview' ? '笔记预览' : '编辑笔记' }}</h2>
          <div v-if="stage === 'preview'" class="preview"><h3>{{ draft.title }}</h3><p>{{ draft.date }} · {{ draft.series }} · {{ draft.tags }}</p><div class="vp-doc" v-html="livePreview"></div></div>
          <template v-else>
            <label class="note-title-field">标题<input v-model="draft.title" placeholder="给这篇笔记起个标题" required></label>
            <div class="notebook-spread">
              <label>Markdown 正文<textarea v-model="draft.body" rows="12" placeholder="从一个问题、一段代码，或今天的新发现开始。"></textarea></label>
              <div class="live-leaf">
                <span>实时预览</span>
                <div v-if="draft.body.trim()" class="vp-doc" v-html="livePreview"></div>
                <div v-else class="empty-desk"><img src="/workspace/blank-page.svg" alt="" width="137" height="83"><p>正文会显示在这里。</p></div>
              </div>
            </div>
            <details class="metadata" open><summary>发布资料</summary>
              <div class="fields">
                <label>内容地址<input v-model.trim="draft.slug" required :readonly="!!store.entries.find(item => item.id === entryId)?.published"></label>
                <JournalDate v-model="draft.date" label="发布日期" :max="chinaDay()" :readonly="!!store.entries.find(item => item.id === entryId)?.published" />
                <div class="series-field">
                  <label>系列<input v-model="draft.series"></label>
                  <JournalSelect v-if="series.length" :model-value="series.includes(draft.series) ? draft.series : ''" label="使用已有系列" icon="folder"
                    :options="series.map(value => ({ value, label:value }))" @update:model-value="draft.series = $event" />
                </div>
                <label>标签（逗号分隔）<input v-model="draft.tags"></label>
              </div>
              <label>摘要<textarea v-model="draft.summary" rows="2"></textarea></label>
            </details>
            <label class="upload-slip"><JournalIcon name="image" /> 添加图片<input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" @change="uploadImage"></label>
            <div v-if="store.media.length" class="actions">
              <button v-for="file in store.media" :key="file.name" class="quiet" type="button" @click="draft.body += '\n\n![](' + encodeURIComponent(file.name) + ')'">插入 {{ file.name }}</button>
            </div>
          </template>
          <p v-if="duplicated">该地址已存在。</p>
          <p v-if="missing.length">待补齐的本地图片 · {{ missing.join('、') }}</p>
          <div class="actions editor-actions">
            <template v-if="stage === 'preview'">
              <button type="button" class="quiet" @click="stage = 'edit'">返回编辑</button>
              <button type="button" class="journal-button" :disabled="busy" @click="storeNote(true)">确认发布</button>
            </template>
            <template v-else>
              <button class="journal-button" type="submit" :disabled="busy">{{ stage === 'import' ? '确认并保存草稿' : '保存草稿' }}</button>
              <button v-if="stage === 'edit'" type="button" class="quiet" @click="stage = 'preview'">预览全文</button>
            </template>
            <button type="button" class="quiet" @click="stage = ''">收起编辑器</button>
          </div>
        </form>
        <h2>笔记记录</h2>
        <div class="actions filters">
          <label class="journal-search"><JournalIcon name="search" /><input v-model="query" type="search" aria-label="搜索工作台笔记" placeholder="搜索标题或摘要"></label>
          <JournalSelect v-model="status" label="按状态筛选" icon="list" :options="statusOptions" />
          <JournalSelect v-model="filterSeries" label="按系列筛选" icon="folder" :options="options('全部系列', series)" />
          <JournalSelect v-model="filterTag" label="按标签筛选" icon="tag" :options="options('全部标签', tags)" />
        </div>
        <div v-if="!entries.length" class="empty-desk register-empty">
          <img src="/workspace/blank-page.svg" alt="" width="137" height="83">
          <p>{{ store.entries.length ? '没有符合条件的笔记。' : '这里会收录你在工作台保存的笔记。' }}</p>
        </div>
        <article v-for="entry in entries" :key="entry.id" class="register-row">
          <div><strong>{{ entry.draft.title }}</strong><small>{{ statusLabels[entry.status] }}<template v-if="entry.status === 'published' && JSON.stringify(entry.published) !== JSON.stringify(entry.draft)"> · 有未发布修改</template></small></div>
          <div class="actions">
            <template v-if="entry.status === 'trash'"><button class="quiet" @click="changeStatus(entry, entry.previous || 'draft')">恢复</button></template>
            <template v-else>
              <button class="quiet" @click="edit(entry)">编辑</button>
              <template v-if="entry.status === 'published' && entry.published"><RouteLink :to="notebookPath(entry.published.slug)">查看公开版本 <JournalIcon name="arrow-up-right" /></RouteLink><button class="quiet" @click="changeStatus(entry, 'offline')">下线</button></template>
              <button v-else-if="entry.status === 'offline'" class="quiet" @click="changeStatus(entry, 'published')">恢复公开</button>
              <button class="quiet" @click="changeStatus(entry, 'trash')">移入回收站</button>
            </template>
          </div>
        </article>
      </section>
      <section v-else-if="panel === '内容表现'" class="journal-sheet">
        <h2>内容表现</h2>
        <JournalSelect v-model="statsPath" label="查看单篇" icon="book" :options="publicNotes.map(item => ({ value:item.path, label:item.title }))" />
        <template v-if="metrics">
          <p>累计阅读 {{ metrics.reads }} · 点赞 {{ metrics.likes }}</p>
          <h3>近七天的阅读</h3>
          <div class="trend" aria-label="七天阅读趋势">
            <div v-for="point in trend" :key="point.day" class="trend-day">
              <b>{{ point.count }}</b><span aria-hidden="true" :style="{ '--bar': (point.count / maxDaily) * 100 + '%' }"></span>
              <time :datetime="point.day">{{ point.day.slice(5) }}</time>
            </div>
          </div>
        </template>
        <h3>热门笔记</h3><p>近 30 天的阅读与点赞。</p>
        <div v-for="note in ranking" :key="note.link" class="register-row">
          <RouteLink :to="note.link">{{ publicNotes.find(item => item.path === note.link)?.title || note.link }}</RouteLink><small>阅读 {{ note.reads }} · 点赞 {{ note.likes }}</small>
        </div>
      </section>
      <section v-else-if="panel === '项目管理'" class="journal-sheet">
        <h2>项目资料</h2>
        <JournalSelect :model-value="String(projectIndex)" label="选择项目" icon="folder"
          :options="store.projects.map((item, index) => ({ value:String(index), label:item.title }))" @update:model-value="loadProject(Number($event))" />
        <form v-if="project" class="editor" @submit.prevent="saveProject()">
          <label>名称<input v-model="project.title" required></label><label>介绍<textarea v-model="project.description"></textarea></label>
          <label>成果（每行一条）<textarea :value="project.highlights.join('\n')" @input="project.highlights = ($event.target as HTMLTextAreaElement).value.split('\n')"></textarea></label>
          <label>技术标签（逗号分隔）<input :value="project.tags.join(',')" @input="project.tags = ($event.target as HTMLInputElement).value.split(',')"></label>
          <label>项目文档<input v-model="project.docsUrl"></label><label>源码地址<input v-model="project.sourceUrl" type="url"></label>
          <label class="check"><input v-model="project.featured" type="checkbox"> 首页精选</label>
          <div class="actions"><button class="journal-button">保存项目</button><button type="button" class="quiet" :disabled="!projectIndex" @click="saveProject(-1)">上移并保存</button><button type="button" class="quiet" :disabled="projectIndex === store.projects.length - 1" @click="saveProject(1)">下移并保存</button></div>
        </form>
      </section>
      <section v-else-if="panel === '站点资料' && profile" class="journal-sheet">
        <h2>站点资料</h2>
        <form class="editor" @submit.prevent="saveProfile">
          <label>姓名<input v-model="profile.name" required></label><label>学校<input v-model="profile.school"></label><label>首页自我介绍<input v-model="profile.role"></label>
          <label>关于页介绍<textarea v-model="profile.introduction"></textarea></label>
          <label>当前实习单位<input v-model="profile.internship.company"></label>
          <label>头像地址<input v-model="profile.avatar"></label><label>GitHub<input v-model="profile.github" type="url"></label><label>邮箱<input v-model="profile.email" type="email"></label>
          <button class="journal-button">保存资料</button>
        </form>
      </section>
      <section v-else-if="panel === '媒体管理'" class="journal-sheet">
        <h2>媒体图片</h2><label class="upload-slip"><JournalIcon name="image" /> 添加图片<input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" @change="uploadImage"></label>
        <p v-if="!store.media.length">暂无已上传图片。</p>
        <div v-for="file in store.media" :key="file.name" class="register-row">
          <img :src="file.url" alt="" width="72">
          <div>{{ file.name }}<small>{{ usages(file.name).map(entry => entry.draft.title).join('、') || '暂无引用' }}</small></div>
          <button class="quiet" :disabled="!!usages(file.name).length" @click="removeImage(file.name)">移除图片</button>
        </div>
      </section>
      <NoteComments v-else-if="panel === '评论管理'" />
      <section v-else class="journal-sheet">
        <h2>操作记录</h2><button class="journal-button" @click="exportData"><JournalIcon name="download" /> 导出内容</button>
        <ol><li v-for="(item, i) in store.log" :key="i"><time :datetime="item.time">{{ item.time.slice(0,16).replace('T',' ') }} UTC</time> · {{ item.action }}</li></ol>
      </section>
      <form v-if="pending" class="journal-sheet confirmation" aria-label="确认操作" @submit.prevent="confirmAction">
        <strong>确认{{ pending.label }}？</strong>
        <div class="actions"><button ref="confirmButton" class="journal-button">确认操作</button><button type="button" class="quiet" @click="pending = undefined">取消</button></div>
      </form>
        </div>
      </div>
    </template>
  </main>
</template>

<style scoped>
.workspace { width:min(1130px,calc(100% - 44px)); max-width:100%; padding-top:calc(var(--vp-nav-height,64px) + 35px); }
.login {
  display:grid; grid-template-columns:minmax(0, .92fr) minmax(0,1.15fr); align-items:stretch;
  border:1px solid #d3c3a5; border-radius:5px 14px 12px 5px; overflow:hidden;
  background:#fbf5e7; box-shadow:0 3px #ede1c9,0 5px #cab999,0 8px #879176,0 18px 28px -17px #51442e;
}
.login-copy { display:grid; justify-items:start; align-content:center; gap:17px; padding:clamp(25px,5vw,68px); border-left:8px solid #828d6e; }
.login h1 { margin:9px 0 0; font:600 clamp(35px,5vw,62px)/1.1 var(--journal-serif); }
.login p { margin:0 0 7px; color:#655c4b; font-size:16px; line-height:1.8; }
.login-form,.login-form label { display:grid; gap:8px; width:100%; }
.login-form .journal-button { justify-self:start; }
.desk-owner { display:flex; align-items:center; gap:11px; font:italic 23px/1.15 Georgia,serif; }
.desk-owner img { flex:none; object-fit:cover; padding:3px; background:#fff8e9; border:1px solid #cfc1a4; border-radius:2px; rotate:-5deg; }
.login-photo { position:relative; margin:0; min-height:400px; background:#70563a; overflow:hidden; }
.login-photo img { position:absolute; width:100%; height:100%; object-fit:cover; object-position:51% 53%; }
.login-photo::after { content:""; position:absolute; inset:0; pointer-events:none; box-shadow:inset 6px 0 12px #20150e40; }
.ink-button { gap:13px; color:#fff8e7; background:#445540; border-color:#354632; box-shadow:0 3px #273826; }

.desk-layout { display:grid; grid-template-columns:205px minmax(0,1fr); gap:30px; align-items:start; }
.desk-rail {
  position:sticky; top:calc(var(--vp-nav-height,64px) + 22px); min-width:0; padding:20px 14px 12px;
  background:repeating-linear-gradient(38deg,#ffffff04 0 1px,transparent 1px 3px),#3e4d3a;
  color:#f9f0da; border:1px solid #354431; border-radius:6px 11px 9px 5px; box-shadow:0 3px #2a3828,0 10px 17px -12px #312d23;
}
.desk-rail .desk-owner { padding:4px 6px 17px; border-bottom:1px solid #f1e5c441; }
.desk-owner small { display:block; margin-top:4px; font:11px/1.3 system-ui,sans-serif; color:#e2d7bd; }
.workspace-tabs { display:grid; gap:4px; margin:13px 0 8px; }
.workspace-tabs button,.rail-exit { display:flex; align-items:center; text-align:left; gap:9px; min-height:43px; padding:6px 9px; border-radius:3px 6px; white-space:nowrap; }
.workspace-tabs button:hover,.rail-exit:hover { background:#f0e6bf22; }
.workspace-tabs button[aria-pressed="true"] { background:#e4e3c9; color:#354530; box-shadow:0 2px #263725; }
.workspace-tabs svg { width:20px; height:20px; flex:none; fill:none; stroke:currentColor; stroke-width:1.5; stroke-linecap:round; stroke-linejoin:round; }
.rail-exit { font-size:13px; color:#e2d7bd; }
.desk-title { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:19px; }
.desk-title h1 { font:600 clamp(29px,4vw,43px)/1.1 var(--journal-serif); margin:0; }
.desk-title h1:focus { outline:none; }
.local-label { display:flex; align-items:center; gap:6px; white-space:nowrap; font-size:12px; color:#645a44; }
.local-label i { width:7px; height:7px; border-radius:50%; background:#789271; }
.notice { padding:6px 12px; margin-block:10px; background:var(--journal-wash); color:var(--journal-ink); border-left:3px solid #899776; font-size:13px; }
.dashboard { display:grid; gap:18px; }
.dashboard-cover { position:relative; isolation:isolate; overflow:hidden; border:1px solid #594d39; border-radius:5px 10px 9px 5px; min-height:253px; display:grid; align-items:end; color:#fff8e6; background:#534433; box-shadow:var(--journal-shadow); }
.dashboard-cover img,.dashboard-cover::after { position:absolute; inset:0; width:100%; height:100%; z-index:-2; object-fit:cover; object-position:50% 56%; }
.dashboard-cover::after { content:""; z-index:-1; background:linear-gradient(0deg,#241b12e8,transparent 85%); }
.dashboard-cover > div { padding:22px; }
.dashboard-cover h2 { font-size:33px; margin-bottom:16px; }
.upload-slip { position:relative; display:inline-flex; align-items:center; gap:7px; min-height:44px; border:1px solid #d7c7a8; border-radius:4px; padding:5px 13px; cursor:pointer; background:#fbf3e3; color:#4a3e2d; }
.upload-slip input { position:absolute; inset:0; width:100%; height:100%; opacity:0; cursor:pointer; margin:0; }
.upload-slip:focus-within { outline:2px solid #9ea67e; outline-offset:3px; }
.actions { display:flex; flex-wrap:wrap; align-items:center; gap:10px 14px; }
.register-index,.desk-trays { display:grid; gap:10px; grid-template-columns:repeat(3,minmax(0,1fr)); }
.register-index > * { display:grid; justify-items:start; gap:3px; padding:9px 14px; text-align:left; border:1px solid #cec09f; border-radius:4px; background:linear-gradient(90deg,#e9dfc7,#fff8eb 16%); color:#61553e; box-shadow:0 2px #deceb0; }
.register-index b { font:28px/1 Georgia,serif; color:#445540; }
.register-index span { font-size:12px; }
.desk-trays { grid-template-columns:1fr 1fr; }
.desk-trays section { min-width:0; padding:17px; }
.draft-tray { border-top:4px solid #8e9a78; }
.publication-tray { border-top:4px solid #b48562; }
.empty-desk { display:grid; justify-items:center; gap:3px; padding:7px 8px; color:#746650; text-align:center; font-size:13px; }
.empty-desk p { margin:0; }
.tray-list { padding:0; margin:0; list-style:none; }
.tray-list li + li { border-top:1px dashed #d9ccb1; }
.tray-list :is(a,button) { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:2px 7px; width:100%; padding-block:8px; text-align:left; color:#45533c; }
.tray-list time { grid-column:1 / -1; font:11px/1.4 ui-monospace,monospace; color:#7b6a51; }
.tray-list strong { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font:600 15px/1.4 var(--journal-serif); }
.tray-list :is(a,button):hover strong { text-decoration:underline; }
.note-management { padding:clamp(12px,2.5vw,24px); }
.notebook-editor { padding:15px 0; }
.note-title-field input { font:600 clamp(19px,3vw,27px)/1.4 var(--journal-serif); background:#fffcf4; }
.notebook-spread { display:grid; grid-template-columns:1fr 1fr; border:1px solid #cdbda2; border-radius:5px; box-shadow:0 2px #e5d8ba; }
.notebook-spread > label,.live-leaf { min-width:0; padding:12px; background:#fff9eb; }
.notebook-spread textarea { font:13px/1.8 ui-monospace,monospace; border:none; background:repeating-linear-gradient(0deg,transparent 0 22px,#b6a38425 22px 23px); padding-inline:2px; }
.live-leaf { border-left:1px solid #d4c5a8; background:#fffdf6; box-shadow:inset 4px 0 9px -7px #77664b; overflow:hidden; }
.live-leaf > span,.notebook-spread > label { font-size:13px; color:#71634c; }
.live-leaf :deep(pre) { overflow:auto; }
.live-leaf :deep(.vp-doc) { overflow-wrap:anywhere; }
.live-leaf .empty-desk { margin-top:27px; }
.register-empty { margin-top:10px; padding:14px; border:1px dashed #d6c8ab; }
@media(max-width:860px) {
  .desk-layout { grid-template-columns:minmax(145px, .28fr) minmax(0,1fr); gap:18px; }
  .desk-rail { padding-inline:9px; }
}
@media(max-width:660px) {
  .workspace { width:calc(100% - 28px); padding-top:22px; }
  .login { grid-template-columns:1fr; }
  .login-copy { padding:24px; gap:13px; }
  .login-photo { min-height:0; aspect-ratio:2.15; border-top:1px solid #a28965; }
  .login-photo img { object-position:52% 55%; }
  .desk-layout { grid-template-columns:minmax(0,1fr); gap:19px; }
  .desk-rail { position:relative; top:0; padding:9px 8px; display:grid; grid-template-columns:minmax(0,1fr) auto; }
  .desk-rail .desk-owner { border-bottom:0; font-size:19px; padding:2px 5px; }
  .desk-rail .desk-owner img { width:32px; height:32px; }
  .workspace-tabs { grid-column:1/-1; grid-row:2; grid-template-columns:repeat(4,minmax(0,1fr)); margin:7px 0 0; gap:3px; }
  .workspace-tabs button { justify-content:center; font-size:12px; padding:5px 2px; gap:4px; }
  .workspace-tabs svg { width:14px; height:14px; }
  .rail-exit { grid-column:2; grid-row:1; }
  .dashboard-cover { min-height:210px; }
  .dashboard-cover > div { padding:17px; }
}
@media(max-width:470px) {
  .desk-trays,.notebook-spread { grid-template-columns:minmax(0,1fr); }
  .workspace-tabs button { flex-direction:column; gap:2px; }
  .live-leaf { border-left:0; border-top:1px solid #d4c5a8; box-shadow:none; }
  .register-index > * { padding-inline:8px; }
  .dashboard-cover h2 { font-size:28px; }
}
@media(prefers-reduced-motion:no-preference) {
  .login-copy,.dashboard-cover,.desk-trays { animation:desk-arrive .56s cubic-bezier(.2,.75,.3,1) backwards; }
  .login-photo img { animation:desk-photo .7s cubic-bezier(.2,.75,.3,1) backwards; }
  .desk-trays { animation-delay:110ms; }
  .register-index > * { transition:transform .18s; }
  .register-index > :is(:hover,:focus-visible) { transform:translateY(-2px); }
}
@keyframes desk-arrive { from { opacity:0; translate:0 8px; } }
@keyframes desk-photo { from { scale:1.045; opacity:.6; } }
h2,h3 { font-family:var(--journal-serif); }
h2 { font-size:25px; margin-block:0 14px; }
h3 { font-size:18px; margin-top:18px; }
.editor { display:grid; gap:14px; margin-block:18px; padding-block:14px; border-block:1px dashed var(--journal-edge); }
.editor label:not(.upload-slip) { display:grid; gap:4px; }
.editor .upload-slip { justify-self:start; }
.series-field { display:grid; gap:6px; }
.editor .check { display:flex; align-items:center; }
.editor .check input { min-height:auto; }
.editor textarea { width:100%; resize:vertical; }
.filters { margin-block:8px 12px; }
.editor-actions { position:sticky; bottom:0; padding:9px; border:1px solid #ddd0b2; border-radius:4px; background:#fbf3e3; z-index:1; }
.note-management .notebook-spread textarea { border:none; background:repeating-linear-gradient(0deg,transparent 0 22px,#b6a38425 22px 23px); }
.note-management .register-row { padding-inline:10px; background:#fbf4e4; border:1px solid #e0d3b8; margin-top:8px; border-radius:4px; }
.editor > .journal-button { justify-self:start; }
.fields { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr)); gap:10px; margin-block:10px; }
.preview { padding:16px; background:#fffefa; border:1px solid var(--journal-edge); }
.preview :deep(pre) { overflow:auto; padding:12px; background:var(--journal-wash); }
.register-row { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; padding:12px 0; border-bottom:1px solid var(--journal-edge); }
.register-row small { display:block; color:var(--journal-muted); }
.register-row img { object-fit:contain; max-height:72px; }
.quiet,.register-row a { min-height:44px; color:var(--journal-green); text-decoration:underline; text-underline-offset:3px; }
.register-row a { display:inline-flex; align-items:center; gap:5px; }
.quiet:disabled { opacity:.55; cursor:default; }
input[type=file] { max-width:100%; margin-block:6px; }
label,select { max-width:100%; }
.trend { display:grid; grid-template-columns:repeat(7,minmax(0,1fr)); gap:6px; padding:10px 0; }
.trend-day { display:grid; grid-template-rows:auto 64px auto; gap:4px; justify-items:center; color:var(--journal-muted); font-size:11px; }
.trend-day span { width:min(22px,100%); height:max(2px,var(--bar)); align-self:end; background:#839572; border-radius:2px; }
.confirmation { position:sticky; bottom:12px; z-index:2; }
</style>
