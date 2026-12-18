import { defineAsyncComponent } from 'vue'
import { defineClientConfig } from 'vuepress/client'
import Layout from './theme/layouts/Layout.vue'
import './theme/styles/custom.css'
import './theme/styles/journal.css'

export default defineClientConfig({
  layouts: { Layout },
  enhance({ app }) {
    app.component('PersonalHome', defineAsyncComponent(() => import('./theme/components/PersonalHome.vue')))
    app.component('AboutProfile', defineAsyncComponent(() => import('./theme/components/AboutProfile.vue')))
    app.component('ProjectList', defineAsyncComponent(() => import('./theme/components/ProjectList.vue')))
    app.component('JournalWorkspace', defineAsyncComponent(() => import('./theme/components/JournalWorkspace.vue')))
    app.component('NotebookReader', defineAsyncComponent(() => import('./theme/components/NotebookReader.vue')))
  },
})
