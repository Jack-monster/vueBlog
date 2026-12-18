import MarkdownIt from 'markdown-it'
import { parse } from 'yaml'
import { type Draft, type Media, chinaDay } from './workspace'

const markdown = new MarkdownIt({ html: false })
export const blankDraft = (): Draft => ({
  title: '', slug: '', body: '', summary: '', series: '', tags: '', date: chinaDay(),
})

export function importDraft(source: string, filename: string): Draft {
  const normalized = source.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  const frontmatter = normalized.match(/^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/)
  if (!frontmatter && normalized.startsWith('---\n')) throw new Error('Markdown 开头的元信息没有结束分隔线。')
  const meta = frontmatter ? parse(frontmatter[1], { maxAliasCount: 0 }) : {}
  if (meta !== null && (typeof meta !== 'object' || Array.isArray(meta))) throw new Error('元信息应使用字段和值。')
  const body = normalized.slice(frontmatter?.[0].length ?? 0).trim()
  const draft = blankDraft()
  const read = (field: string) => {
    const value = meta?.[field]
    if (value == null) return ''
    if (typeof value !== 'string') throw new Error(field + ' 字段应为文本。')
    return value.trim()
  }
  const address = read('slug') || read('permalink')
  const suggested = filename.replace(/\.md$/i, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  const rawTags = meta?.tags
  if (Array.isArray(rawTags) && !rawTags.every(tag => typeof tag === 'string')) throw new Error('标签列表只能包含文本。')
  return {
    ...draft,
    title: read('title') || body.match(/^#\s+(.+)$/m)?.[1] || filename.replace(/\.md$/i, ''),
    slug: address ? address.split('/').filter(Boolean).at(-1) || '' : suggested,
    body,
    summary: read('description') || read('summary'),
    series: read('series'),
    tags: Array.isArray(rawTags) ? rawTags.join('，') : read('tags'),
    date: (read('createTime') || read('date') || draft.date).slice(0, 10).replaceAll('/', '-'),
  }
}

function localImage(source: string) {
  return !/^(?:https?:\/\/|\/)/i.test(source)
}
function imageName(source: string) {
  try { return decodeURIComponent(source.split('/').at(-1) || '') } catch { return source }
}
export function imageReferences(body: string) {
  return markdown.parse(body, {}).flatMap(token => token.children ?? []).flatMap(token => {
    const source = token.attrGet('src')
    return token.type === 'image' && source && localImage(source) ? [imageName(source)] : []
  })
}
markdown.renderer.rules.image = (tokens, index, options, env: { media?: Media[] }, self) => {
  const token = tokens[index]
  const source = token.attrGet('src') ?? ''
  const file = localImage(source) && env.media?.find(media => media.name === imageName(source))
  if (file) token.attrSet('src', file.url)
  token.attrSet('alt', self.renderInlineAsText(token.children ?? [], options, env))
  return self.renderToken(tokens, index, options)
}
export const renderDraft = (body: string, media: Media[]) => markdown.render(body, { media })

// 阅读页已有标题。省去重复的首行，历史长文中的独立章节保留在目录内。
export function renderArticle(note: Draft, media: Media[]) {
  const env = { media }
  const tokens = markdown.parse(note.body, env)
  if (tokens[0]?.type === 'heading_open' && tokens[0].tag === 'h1'
      && tokens[1]?.content.trim() === note.title.trim()) {
    tokens.splice(0, 3)
  }
  if (tokens.some(token => token.type === 'heading_open' && token.tag === 'h1')) {
    for (const token of tokens) {
      if (token.type === 'heading_open' || token.type === 'heading_close') {
        token.tag = 'h' + Math.min(6, Number(token.tag[1]) + 1)
      }
    }
  }
  return markdown.renderer.render(tokens, markdown.options, env)
}
