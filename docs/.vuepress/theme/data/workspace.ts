import { computed, onMounted, shallowRef } from 'vue'
import { homeData, type HomeProfile, type ProjectItem, type TimelineItem } from './home'
import { api } from './api'

export type Draft = {
  title: string
  slug: string
  body: string
  summary: string
  series: string
  tags: string
  date: string
}
export type Entry = {
  id: string
  draft: Draft
  published?: Draft
  updated?: string
  status: 'draft' | 'published' | 'offline' | 'trash'
  previous?: Entry['status']
}
export type Media = { name: string, url: string }
export type StackGroup = { title: string, items: string[] }
export type Workspace = {
  // 兼容升级前只在公开接口返回这两组数据的服务。
  timeline?: TimelineItem[]
  stackGroups?: StackGroup[]
  entries: Entry[]
  media: Media[]
  log: { time: string, action: string }[]
  projects: ProjectItem[]
  profile: HomeProfile
}
export type NoteSummary = {
  path: string
  title: string
  time: string
  updated: string
  summary: string
  series: string
  tags: string[]
  reads: number
  likes: number
}
export type Ranking = { link: string, reads: number, likes: number }
export type PublicSite = {
  profile: HomeProfile
  projects: ProjectItem[]
  notes: NoteSummary[]
  popular: Ranking[]
  featured: string[]
  timeline: TimelineItem[]
  stackGroups: StackGroup[]
}

const site = shallowRef<PublicSite>({ profile:homeData.profile, projects:[], notes:[], popular:[], featured:[], timeline:[], stackGroups:[] })
export const siteState = shallowRef<'idle' | 'loading' | 'ready' | 'error'>('idle')
let loading: Promise<void> | undefined
export function refreshPublicSite() {
  if (loading) return loading
  if (siteState.value !== 'ready') siteState.value = 'loading'
  loading = api<PublicSite>('/public/site', { cache:'no-cache' }).then(data => {
    site.value = data
    siteState.value = 'ready'
  }).catch(() => {
    if (siteState.value !== 'ready') siteState.value = 'error'
  }).finally(() => { loading = undefined })
  return loading
}
// 保存前已发出的读取可能仍返回旧数据。等它完成后再请求一次。
export async function refreshAfterSave() {
  if (loading) await loading
  await refreshPublicSite()
}
export const publicSite = computed(() => site.value)
export function usePublicSite() {
  onMounted(() => {
    if (siteState.value !== 'ready') void refreshPublicSite()
  })
  return publicSite
}
export function usePublicNotes() {
  const source = usePublicSite()
  return computed(() => source.value.notes)
}

export const emptyWorkspace: Workspace = { entries:[], media:[], log:[], projects:[], profile:homeData.profile }
export const chinaDay = () => new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10)
export const notebookPath = (slug: string) => '/notebook/?note=' + encodeURIComponent(slug)

export type WorkspaceEditorProps = {
  store: Workspace
  busy: boolean
  mutate: (path: string, request: RequestInit, success: string, accepted?: (result: Workspace) => boolean) => Promise<boolean>
  notify: (message: string) => void
  confirm: (label: string, run: () => void) => void
}

export const splitItems = (text: string) => [...new Set(text.split(/[,，、\n]/).map(item => item.trim()).filter(Boolean))]
export const validImage = (file: File) => /^image\/(png|jpeg|webp|gif|avif)$/.test(file.type) && file.size > 0 && file.size <= 1024 * 1024
