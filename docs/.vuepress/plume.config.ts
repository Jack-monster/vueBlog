import { defineThemeConfig } from 'vuepress-theme-plume'
import { zhCollections } from './collections'

export default defineThemeConfig({
  logo: '/journal-cat.webp',
  appearance: false,
  collections: zhCollections,
})
