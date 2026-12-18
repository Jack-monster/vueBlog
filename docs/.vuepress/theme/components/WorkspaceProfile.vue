<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import JournalIcon from './JournalIcon.vue'
import JournalSelect from './JournalSelect.vue'
import { json } from '../data/api'
import type { TimelineItem } from '../data/home'
import { splitItems, siteState, usePublicSite, type StackGroup, type WorkspaceEditorProps } from '../data/workspace'

const props = defineProps<WorkspaceEditorProps>()
const site = usePublicSite()
const tabs = ['个人资料', '个人经历', '技术栈'] as const
const tab = ref<typeof tabs[number]>('个人资料')
const history = computed(() => tab.value === '个人经历')
const copy = <T,>(value:T):T => JSON.parse(JSON.stringify(value))
const profile = ref(copy(props.store.profile))
const timeline = ref<TimelineItem[]>()
const groups = ref<StackGroup[]>()
const source = computed(() => siteState.value === 'ready' ? site.value : undefined)
// 旧工作台没有这两个字段。只在首次取得数据时填入，后台刷新不覆盖正在编辑的草稿。
watch(() => props.store.timeline ?? source.value?.timeline, rows => {
  if (!timeline.value && rows) timeline.value = copy(rows)
}, { immediate:true })
watch(() => props.store.stackGroups ?? source.value?.stackGroups, rows => {
  if (!groups.value && rows) groups.value = copy(rows)
}, { immediate:true })
const links = computed(() => [
  { value:'', label:'按同名项目自动匹配' },
  ...props.store.projects.flatMap(p => p.slug ? [{ value:p.slug, label:p.title }] : []),
])
const rows = computed(() => history.value ? timeline.value : groups.value)
const active = ref(0)
const list = ref<HTMLElement>()
function choose(next: typeof tabs[number]) {
  if (props.busy || next === tab.value) return
  props.notify('')
  active.value = 0
  tab.value = next
}
function focusRow(i:number) {
  active.value = i
  nextTick(() => list.value?.querySelector<HTMLInputElement>('.opened input')?.focus())
}
function add() {
  if (history.value) {
    timeline.value!.unshift({ period:'', title:'', subtitle:'', description:'' })
    focusRow(0)
  } else {
    groups.value!.push({ title:'', items:[] })
    focusRow(groups.value!.length - 1)
  }
}
function move<T>(items:T[], from:number, to:number) {
  items.splice(to, 0, ...items.splice(from, 1))
  active.value = to
}
function reorder(from:number, to:number) {
  if (history.value) move(timeline.value!, from, to)
  else move(groups.value!, from, to)
}
function remove(i:number) {
  const items = rows.value!
  props.confirm('移除「' + (items[i].title || '未命名条目') + '」', () => {
    items.splice(i,1)
    active.value = Math.min(i, items.length-1)
    props.notify('已从草稿移除，保存后对外生效。')
  })
}
function invalid(i:number, message:string) {
  props.notify(message)
  focusRow(i)
}
async function save() {
  if (tab.value === '个人资料') {
    const data = profile.value
    if (!data.name.trim() || !/^https?:\/\//i.test(data.github) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)
      || !/^(https?:\/\/|\/(?!\/))/i.test(data.avatar)) return props.notify('请核对姓名、GitHub、邮箱和头像地址。')
    await props.mutate('/admin/profile', json('PUT', data), '已保存站点资料')
  } else if (history.value) {
    const items = timeline.value!.map(t => ({
      ...t, title:t.title.trim(), period:t.period.trim(), subtitle:t.subtitle.trim(),
      description:t.description.trim(), projectSlug:t.projectSlug || undefined,
    }))
    const i = items.findIndex(item => !item.period || !item.title)
    if (i >= 0) return invalid(i, '请填写经历的时间和标题。')
    const ok = await props.mutate('/admin/timeline', json('PUT', { timeline:items }), '已保存个人经历',
      data => Array.isArray(data.timeline) && data.timeline.length === items.length &&
        data.timeline.every((row,i) => row.title === items[i].title && row.period === items[i].period &&
          row.subtitle === items[i].subtitle && row.description === items[i].description &&
          (row.projectSlug || '') === (items[i].projectSlug || '')))
    if (ok) { await nextTick(); timeline.value = copy(props.store.timeline!) }
  } else {
    const items = groups.value!.map(g => ({ title:g.title.trim(), items:splitItems(g.items.join(',')) }))
    const i = items.findIndex(g => !g.title || !g.items.length)
    if (i >= 0) return invalid(i, '请填写分组名称，并至少添加一项技术。')
    const duplicate = items.findIndex((g,i) => items.findIndex(other => other.title === g.title) !== i)
    if (duplicate >= 0) return invalid(duplicate, '分组名称重复，请换一个名称。')
    const ok = await props.mutate('/admin/stack-groups', json('PUT', { stackGroups:items }), '已保存技术栈',
      data => Array.isArray(data.stackGroups) && data.stackGroups.length === items.length &&
        data.stackGroups.every((row,i) => row.title === items[i].title && JSON.stringify(row.items) === JSON.stringify(items[i].items)))
    if (ok) { await nextTick(); groups.value = copy(props.store.stackGroups!) }
  }
}
</script>

<template>
  <section class="desk-editor">
    <nav class="editor-tools profile-tabs" aria-label="站点资料分类">
      <button v-for="(t,i) in tabs" type="button" :key="t" :aria-pressed="tab===t" :disabled="busy" @click="choose(t)">
        <JournalIcon :name="['person','compass','layers'][i]" />{{ t }}
      </button>
    </nav>
    <form class="journal-sheet" @submit.prevent="save">
      <fieldset :disabled="busy">
        <template v-if="tab === '个人资料'">
          <div class="profile-line"><img :src="profile.avatar" alt=""><h2>{{ profile.name }}</h2></div>
          <div class="editor-grid">
            <label>姓名<input v-model="profile.name" required></label>
            <label>学校<input v-model="profile.school"></label>
            <label class="wide">首页自我介绍<input v-model="profile.role"></label>
            <label class="wide">关于页介绍<textarea v-model="profile.introduction" rows="3"></textarea></label>
            <label>当前实习单位<input v-model="profile.internship.company"></label>
            <label>实习岗位<input v-model="profile.internship.position"></label>
            <label>头像地址<input v-model="profile.avatar"></label>
            <label>GitHub<input v-model="profile.github" type="url"></label>
            <label class="wide">邮箱<input v-model="profile.email" type="email"></label>
          </div>
        </template>
        <template v-else-if="rows">
          <div class="sheet-title">
            <h2>{{ history ? '我的足迹' : '技术分组' }} <small>{{ rows.length }}</small></h2>
            <button class="journal-button" type="button" @click="add"><JournalIcon name="plus"/>{{ history ? '新增经历' : '新增分组' }}</button>
          </div>
          <p v-if="history ? !store.timeline : !store.stackGroups" class="upgrade-note">当前服务只提供公开资料，编辑内容将在后端升级后支持保存。</p>
          <p v-if="!rows.length" class="blank">暂无{{ tab }}。保存空列表会隐藏关于页的这一栏。</p>
          <ol ref="list" :key="tab" class="ledger" :class="{ trail:history }">
            <li v-for="(row,i) in rows" :key="i" :class="{opened:active===i}">
              <div class="row-head">
                <button class="summary" type="button" :aria-expanded="active===i" @click="active = active === i ? -1 : i">
                  <span class="number">{{ String(i+1).padStart(2,'0') }}</span>
                  <span><strong>{{ row.title || (history ? '新经历' : '新分组') }}</strong>
                    <small>{{ 'period' in row ? row.period : splitItems(row.items.join(',')).join(' · ') }}</small>
                  </span><JournalIcon name="chevron-down"/>
                </button>
                <div class="row-actions">
                  <button type="button" title="上移" :aria-label="'上移第'+(i+1)+'项'" :disabled="i===0" @click="reorder(i,i-1)"><JournalIcon name="arrow-up"/></button>
                  <button type="button" title="下移" :aria-label="'下移第'+(i+1)+'项'" :disabled="i===rows.length-1" @click="reorder(i,i+1)"><JournalIcon name="down"/></button>
                  <button type="button" title="移除" :aria-label="'移除第'+(i+1)+'项'" @click="remove(i)"><JournalIcon name="trash"/></button>
                </div>
              </div>
              <div v-if="active===i" class="editor-grid">
                <template v-if="'period' in row">
                  <label>经历标题<input v-model="row.title" placeholder="公司、项目或学校"></label>
                  <label>时间段<input v-model="row.period" placeholder="2026.08 至今"></label>
                  <label>岗位或身份<input v-model="row.subtitle"></label>
                  <div class="link-field">关联项目
                    <JournalSelect label="关联项目" :options="links" :model-value="row.projectSlug || ''" icon="folder" @update:model-value="row.projectSlug = $event"/>
                  </div>
                  <label class="wide">经历描述<textarea v-model="row.description" rows="3" placeholder="你做了什么，收获了什么？"></textarea></label>
                </template>
                <template v-else>
                  <label class="wide">分组名称<input v-model="row.title" placeholder="例如后端开发"></label>
                  <label class="wide">技术名称（用逗号或换行分隔）<textarea rows="2" :value="row.items.join(',')" @input="row.items = ($event.target as HTMLTextAreaElement).value.split(',')"></textarea></label>
                </template>
              </div>
            </li>
          </ol>
        </template>
        <p v-else>{{ siteState === 'error' ? '暂时无法获取资料，请重新加载。' : '正在加载资料…' }}</p>
        <div v-if="tab==='个人资料' || rows" class="save-line">
          <button class="journal-button ink"><JournalIcon name="save" />{{ tab==='个人资料' ? '保存资料' : '保存'+tab }}</button>
          <small v-if="tab!=='个人资料'">按当前顺序显示在关于页</small>
        </div>
      </fieldset>
    </form>
  </section>
</template>

<style scoped>
.profile-tabs { justify-content:start; gap:2px; }
.profile-tabs button { color:#685b43; background:#efe5d0; border:1px solid #d9cbaf; border-bottom:none; padding:10px clamp(8px,2vw,22px); border-radius:5px 12px 0 0; }
.profile-tabs button[aria-pressed=true] { color:#3f5638; background:#fffaf0; box-shadow:inset 0 3px #839669; transform:translateY(1px); }
.profile-line { display:flex; align-items:center; gap:18px; margin-bottom:22px; }
.profile-line img { width:60px; height:60px; object-fit:cover; rotate:-5deg; box-shadow:var(--journal-shadow); border:4px solid #fffcf3; }
.ledger { padding:0; margin:0; list-style:none; }
.ledger li { position:relative; border-top:1px dashed #d7c9af; }
.ledger li:first-child { border:0; }
.row-head,.summary,.row-actions { display:flex; align-items:center; }
.summary { flex:1; min-width:0; text-align:left; gap:15px; padding:14px 0; }
.summary strong { font:600 18px/1.5 var(--journal-serif); }
.summary small { display:block; font-size:13px; line-height:1.7; color:#796949; }
.summary svg { margin:0 16px 0 auto; transition:rotate .2s; }
.opened .summary svg { rotate:180deg; }
.row-actions button { justify-content:center; width:37px; }
.row-actions button:last-child { color:#994833; }
.number { display:grid; place-items:center; flex:none; font:italic 17px Georgia,serif; background:#f8e9cf; color:#94622e; width:37px; height:37px; border:1px solid #debf91; border-radius:5px; box-shadow:0 2px #dacbb0; }
.trail .number { background:#e8edd9; color:#476247; border-radius:50%; border-color:#bdc5a7; z-index:1; }
.trail li:not(:last-child)::before { content:''; position:absolute; width:1px; top:47px; bottom:-33px; left:18px; border-left:2px dashed #c5bea1; pointer-events:none; }
.ledger .editor-grid { margin:0 0 21px 52px; padding:17px; background:#f5efdf; border:1px solid #e2d7bf; border-radius:3px 8px 6px 4px; box-shadow:0 2px #e7dcc5; animation:journal-settle .24s ease-out; }
.link-field { display:grid; gap:6px; min-width:0; }
.blank { padding:32px 8px; text-align:center; color:var(--journal-muted); }
@container editor (max-width:580px) {
  .profile-tabs button { flex:1; justify-content:center; font-size:13px; padding-inline:2px; gap:4px; }
  .summary { gap:8px; }
  .summary strong { font-size:16px; }
  .summary svg { margin-right:2px; }
  .ledger .editor-grid { margin-left:0; padding:12px; }
  .trail li::before { display:none; }
  .number { display:none; }
  .row-actions button { width:32px; }
}
</style>
