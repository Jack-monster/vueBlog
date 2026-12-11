import { createPage, type Plugin } from 'vuepress/core'
import legacyNoteRoutes from './data/legacyNoteRoutes.json'

export const legacyRoutes: Plugin = {
  name: 'legacy-reader-routes',
  async onInitialized(app) {
    const existing = new Set(app.pages.map(page => page.path))
    const pages = Object.entries(legacyNoteRoutes)
      .filter(([path]) => !existing.has(path))
      .map(([path, slug]) => ({
        path,
        frontmatter: { title: '笔记', search: false, article: false },
        content: `[阅读笔记](/notebook/?note=${encodeURIComponent(slug)})`,
      }))

    // 独立构建时，项目详情由 Layout 中的 ProjectDossier 从 API 加载。
    if (!existing.has('/projects/hc089ddg/')) {
      pages.push({
        path: '/projects/hc089ddg/',
        frontmatter: { title: '项目介绍', search: false, article: false },
        content: '',
      })
    }
    app.pages.push(...await Promise.all(pages.map(options => createPage(app, options))))
  },
}
