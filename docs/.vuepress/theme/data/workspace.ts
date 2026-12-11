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
export type Workspace = {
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
  stackGroups: { title: string, items: string[] }[]
}

const site = shallowRef<PublicSite>({ profile:homeData.profile, projects:[], notes:[], popular:[], featured:[], timeline:[], stackGroups:[] })
export const siteState = shallowRef<'idle' | 'loading' | 'ready' | 'error'>('idle')
let loading: Promise<void> | undefined
export function refreshPublicSite() {
  if (loading) return loading
  if (siteState.value !== 'ready') siteState.value = 'loading'
  loading = api<PublicSite>('/public/site').then(data => {
    site.value = data
    siteState.value = 'ready'
  }).catch(() => {
    siteState.value = 'error'
  }).finally(() => { loading = undefined })
  return loading
}
export function usePublicSite() {
  onMounted(refreshPublicSite)
  return computed(() => site.value)
}
export function usePublicNotes() {
  const source = usePublicSite()
  return computed(() => source.value.notes)
}

export const emptyWorkspace: Workspace = { entries:[], media:[], log:[], projects:[], profile:homeData.profile }
export const chinaDay = () => new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10)
export const notebookPath = (slug: string) => '/notebook/?note=' + encodeURIComponent(slug)
