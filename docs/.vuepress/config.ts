import { viteBundler } from '@vuepress/bundler-vite'
import { defineUserConfig } from 'vuepress'
import { plumeTheme } from 'vuepress-theme-plume'
import { legacyRoutes } from './theme/legacyRoutes'

export default defineUserConfig({
  port: 4175,
  base: '/',
  lang: 'zh-CN',
  title: "Jason's Blog",
  description: 'Jason 的开发笔记和项目手记',
  pagePatterns: ['**/*.md', '!**/.vuepress/**', '!**/node_modules/**', '!en/**', '!blog/**'],
  head: [['link', { rel: 'icon', type: 'image/webp', href: '/journal-cat.webp' }]],
  bundler: viteBundler(),
  shouldPrefetch: false,
  plugins: [legacyRoutes],
  theme: plumeTheme({ cache: 'filesystem', search: false, markdown: { math: false } }),
})
