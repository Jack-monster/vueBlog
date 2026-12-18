<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import JournalIcon from './JournalIcon.vue'
import JournalSelect from './JournalSelect.vue'
import ProjectArt from './ProjectArt.vue'
import { json } from '../data/api'
import type { ProjectItem } from '../data/home'
import { splitItems, validImage, type WorkspaceEditorProps } from '../data/workspace'

const props = defineProps<WorkspaceEditorProps>()
const index = ref(-1)
const creating = computed(() => index.value === -1)
const blank = (): ProjectItem => ({ title:'', eyebrow:'', description:'', tags:[], highlights:[], featured:false })
const project = ref<ProjectItem>(blank())
const gallery = ref(false)
const uploading = ref(false)
const titleInput = ref<HTMLInputElement>()
const choices = computed(() => props.store.projects.map((p,i) => ({ label:p.title, value:String(i) })))
const snapshot = ref('')
const changed = computed(() => JSON.stringify(project.value) !== snapshot.value)

function load(i: number) {
  index.value = i
  gallery.value = false
  project.value = i < 0 ? blank() : JSON.parse(JSON.stringify(props.store.projects[i]))
  snapshot.value = JSON.stringify(project.value)
  if (i < 0) nextTick(() => titleInput.value?.focus())
}
load(props.store.projects.length ? 0 : -1)

function switchProject(i: number) {
  if (props.busy) return
  const change = () => { props.notify(''); load(i) }
  if (changed.value) props.confirm('放弃当前项目未保存的修改', change)
  else change()
}
function selectCover(url?: string) {
  if (url) project.value.coverUrl = url
  else delete project.value.coverUrl
  gallery.value = false
  props.notify('封面已更换，保存项目后对外展示。')
}
async function upload(file?: File) {
  if (!file || props.busy) return
  if (!validImage(file)) return props.notify('请上传不超过 1 MB 的 PNG、JPEG、WebP、GIF 或 AVIF 图片。')
  if (props.store.media.some(item => item.name === file.name)) {
    gallery.value = true
    return props.notify('图库已有同名图片，请从图库选择，或更改文件名后上传。')
  }
  const body = new FormData()
  body.append('file', file)
  uploading.value = true
  try {
    const ok = await props.mutate('/admin/media', { method:'POST', body }, '图片已上传',
      data => data.media.some(item => item.name === file.name && item.url))
    if (ok) {
      await nextTick()
      selectCover(props.store.media.find(item => item.name === file.name)!.url)
    }
  } finally { uploading.value = false }
}
function pick(event: Event) {
  const input = event.target as HTMLInputElement
  void upload(input.files?.[0])
  input.value = ''
}

async function save(move = 0) {
  const draft = project.value
  const title = draft.title.trim()
  if (!title || !draft.description.trim()) return props.notify('请填写项目名称和介绍。')
  if (props.store.projects.some((p,i) => i !== index.value && p.title.trim() === title))
    return props.notify('项目名称已存在，请换一个名称。')
  const docsUrl = draft.docsUrl?.trim()
  const sourceUrl = draft.sourceUrl?.trim()
  if ((docsUrl && !/^(https?:\/\/[^\s]+|\/(?!\/)[^\\\s]*)$/i.test(docsUrl)) ||
      (sourceUrl && !/^https?:\/\/[^\s]+$/i.test(sourceUrl))) return props.notify('请核对项目文档路径和源码链接。')
  const projects = props.store.projects
  const isNew = creating.value
  const original = projects[index.value]
  if (!isNew && !original?.slug && draft.coverUrl !== original?.coverUrl)
    return props.notify('当前服务尚未支持保存封面。请更新后端后再保存项目。')
  const edited: ProjectItem = {
    ...draft, title, description:draft.description.trim(), docsUrl:docsUrl || undefined, sourceUrl:sourceUrl || undefined,
    highlights:draft.highlights.map(line => line.trim()).filter(Boolean), tags:splitItems(draft.tags.join(',')),
  }
  const position = isNew ? projects.length : index.value + move
  if (draft.coverUrl && !props.store.media.some(file => file.url === draft.coverUrl) && draft.coverUrl !== original?.coverUrl)
    return props.notify('选中的图片已从图库移除，请重新上传或选取。')
  const ok = await props.mutate(isNew ? '/admin/projects' : '/admin/projects/' + index.value,
    json(isNew ? 'POST' : 'PUT', { project:edited, position }), isNew ? '已新增项目' : '已保存项目资料',
    data => {
      const saved = data.projects[position]
      return saved?.title === title && (saved.coverUrl || '') === (edited.coverUrl || '') &&
        (isNew ? Boolean(saved.slug) : saved.slug === original.slug)
    })
  if (ok) { await nextTick(); load(position) }
}
</script>

<template>
  <section class="desk-editor">
    <div class="editor-tools">
      <JournalSelect v-if="choices.length" label="选择项目" icon="folder" :options="choices"
        :model-value="String(index)" @update:model-value="switchProject(Number($event))" />
      <button v-if="!creating" class="journal-button ink" type="button" :disabled="busy" @click="switchProject(-1)"><JournalIcon name="plus" />新增项目</button>
      <button v-else-if="choices.length" class="journal-button" type="button" :disabled="busy" @click="switchProject(0)"><JournalIcon name="close" />取消新增</button>
    </div>
    <form class="journal-sheet project-sheet" @submit.prevent="save()">
      <fieldset :disabled="busy">
        <div class="sheet-title"><h2><JournalIcon name="folder" />{{ creating ? '新增项目' : '项目资料' }}</h2>
          <label class="featured"><input type="checkbox" v-model="project.featured"><JournalIcon name="star" /> 首页精选</label>
        </div>
        <p v-if="!store.timeline && !project.slug" class="upgrade-note">新增项目和保存封面需要后端升级。上传的图片会先存入图库。</p>
        <div class="cover-studio" @dragover.prevent @drop.prevent="upload($event.dataTransfer?.files[0])">
          <figure><ProjectArt :project="project" /><figcaption>{{ project.title || '项目封面' }}</figcaption></figure>
          <div>
            <h3>项目封面</h3>
            <p>拖入图片或从图库选取。建议横图比例 2.12∶1，最大 1 MB。</p>
            <div class="button-line">
              <label class="journal-button picker"><JournalIcon name="upload" />{{ uploading ? '正在上传…' : '上传封面' }}
                <input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" @change="pick">
              </label>
              <button type="button" :aria-expanded="gallery" @click="gallery = !gallery"><JournalIcon name="image" />{{ gallery ? '收起图库' : '从图库选择' }}</button>
              <button v-if="project.coverUrl" type="button" @click="selectCover()"><JournalIcon name="refresh" />恢复默认</button>
            </div>
          </div>
        </div>
        <div v-if="gallery" class="media-shelf">
          <p v-if="!store.media.length">图库暂无图片，可直接上传封面。</p>
          <button v-for="file in store.media" :key="file.url" type="button" :aria-pressed="file.url === project.coverUrl"
            @click="selectCover(file.url)">
            <img :src="file.url" loading="lazy" alt=""><span>{{ file.name }}</span>
          </button>
        </div>
        <div class="editor-grid">
          <label>项目名称<input ref="titleInput" v-model="project.title" required placeholder="给项目起个名字"></label>
          <label>技术标签<input :value="project.tags.join(',')" placeholder="Java，Redis，Vue" @input="project.tags = ($event.target as HTMLInputElement).value.split(',')"></label>
          <label class="wide">项目介绍<textarea v-model="project.description" rows="3" required placeholder="这个项目解决了什么问题？"></textarea></label>
          <label class="wide">项目成果（每行一条）<textarea rows="3" :value="project.highlights.join('\n')" @input="project.highlights = ($event.target as HTMLTextAreaElement).value.split('\n')"></textarea></label>
          <label>项目文档<input v-model="project.docsUrl" placeholder="站内路径或完整链接"></label>
          <label>源码地址<input v-model="project.sourceUrl" type="url" placeholder="https://"></label>
        </div>
        <div class="save-line">
          <button class="journal-button ink"><JournalIcon name="save" />{{ creating ? '创建项目' : '保存项目' }}</button>
          <template v-if="!creating">
            <button type="button" :disabled="index===0" @click="save(-1)"><JournalIcon name="arrow-up" />上移并保存</button>
            <button type="button" :disabled="index===store.projects.length-1" @click="save(1)"><JournalIcon name="down" />下移并保存</button>
          </template>
        </div>
      </fieldset>
    </form>
  </section>
</template>

<style scoped>
.project-sheet { border-top:4px solid #a4ad85; }
.featured { display:flex; align-items:center; gap:6px; cursor:pointer; position:relative; color:#826043; font-size:14px; }
.featured input { position:absolute; inset:0; width:100%; opacity:0; cursor:pointer; }
.featured:focus-within { outline:2px solid var(--pine); outline-offset:4px; }
.featured svg { font-size:19px; }
.featured input:checked + svg { fill:#f2c65d; }
.cover-studio { display:grid; grid-template-columns:40% 1fr; align-items:center; gap:6%; padding:24px; margin-bottom:22px; border:1px dashed #cfbea0; background:repeating-linear-gradient(0deg,#89623109 0 1px,transparent 1px 20px),repeating-linear-gradient(90deg,#89623109 0 1px,transparent 1px 20px),#f7f0de; }
figure { position:relative; margin:0; padding:7px; background:#fffcf5; box-shadow:0 0 0 1px #dfd3bb,1px 6px 10px -4px #67482e60; rotate:-2deg; min-width:0; transition:rotate .3s; }
figure::before { content:''; position:absolute; inset:-10px 33% auto; height:21px; background:repeating-linear-gradient(45deg,#babc8dcc 0 4px,#cdd3aeb5 4px 8px); rotate:5deg; }
figure:hover { rotate:0deg; }
figcaption { padding:6px 3px 0; font:15px var(--journal-serif); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.cover-studio p { margin:6px 0 12px; line-height:1.7; color:#6f654f; font-size:14px; }
.picker { position:relative; overflow:hidden; }
.picker input { position:absolute; inset:0; width:100%; height:100%; opacity:0; cursor:pointer; }
.picker:focus-within { outline:2px solid var(--pine); }
.media-shelf { display:grid; grid-template-columns:repeat(auto-fill,minmax(105px,1fr)); gap:10px; max-height:300px; overflow:auto; margin-bottom:18px; padding:5px; }
.media-shelf p { grid-column:1/-1; }
.media-shelf button { display:grid; gap:4px; min-width:0; padding:5px; background:white; border:1px solid #d6ceb8; }
.media-shelf button:is(:hover,[aria-pressed=true]) { outline:2px solid #71865b; }
.media-shelf img { width:100%; aspect-ratio:1.65; object-fit:cover; }
.media-shelf span { font-size:12px; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }
@container editor (max-width:580px) {
  .cover-studio { grid-template-columns:1fr; gap:18px; padding:22px 14px 14px; }
  figure { width:min(94%,320px); justify-self:center; }
}
</style>
