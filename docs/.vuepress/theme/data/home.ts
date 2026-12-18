export interface HomeProfile {
  name: string
  role: string
  introduction: string
  school: string
  email: string
  github: string
  avatar: string
  internship: {
    company: string
    position: string
    period: string
  }
  jobStatus: {
    visible: boolean
    text: string
  }
}

export interface FocusArea {
  index: string
  title: string
  description: string
  tags: string[]
  tone: 'blue' | 'cyan' | 'coral'
}

export interface ProjectItem {
  slug?: string
  coverUrl?: string
  title: string
  eyebrow: string
  description: string
  highlights: string[]
  tags: string[]
  docsUrl?: string
  sourceUrl?: string
  notes?: string[]
  featured?: boolean
}

export const projectKey = (project: ProjectItem) => project.slug || project.title
export const projectPath = (project: ProjectItem) => project.docsUrl === '/projects/hc089ddg/'
  ? project.docsUrl
  : '/projects/?project=' + encodeURIComponent(projectKey(project))

export interface TimelineItem {
  projectSlug?: string
  period: string
  title: string
  subtitle: string
  description: string
}

export interface ArticleItem {
  category: string
  title: string
  description: string
  link: string
}

export const homeData = {
  postcard: {
    image: '/window-journal.webp',
    alt: '窗边摊开的笔记本、铅笔和一杯茶',
    caption: '窗边，写字的地方',
    message: '有些问题当时弄懂了，过一阵又会忘。写下来，下次就有地方可翻。',
    linkText: '去笔记本里翻翻',
    link: '/blog/',
  },
  profile: {
    name: 'Jason',
    role: '平时写 Java，现在也写 Android。',
    introduction: '这里记了几件我花过时间弄明白的事：遥控器的焦点怎么走，协程怎么停下来，还有 Spring AI 怎么一段段返回消息。',
    school: '西安电子科技大学 · 电子信息工程本科',
    email: '1811663227@qq.com',
    github: 'https://github.com/Jack-monster',
    avatar: '/journal-cat.webp',
    internship: {
      company: 'TCL TV',
      position: 'Android 应用开发实习',
      period: '2026.08.17 - 至今',
    },
    // 修改为 true 即可在首页状态卡展示求职状态。
    jobStatus: {
      visible: false,
      text: 'Open to opportunities',
    },
  } satisfies HomeProfile,

  focusAreas: [
    {
      index: '01',
      title: 'Java 后端与系统设计',
      description: '关注可靠服务、数据治理与真实业务中的性能问题。',
      tags: ['Java', 'Spring Boot', 'MySQL', 'Redis'],
      tone: 'blue',
    },
    {
      index: '02',
      title: 'Agent 与 AI 应用工程',
      description: '把模型能力接入业务流程，探索工具调用、流式响应与全链路审计。',
      tags: ['Spring AI', 'Agent', 'Function Calling', 'SSE'],
      tone: 'cyan',
    },
    {
      index: '03',
      title: 'Android 与跨端应用',
      description: '正在 TCL TV 参与 Android 应用开发，也实践过多端产品交付。',
      tags: ['Android', 'Vue 3', 'UniApp', 'HarmonyOS'],
      tone: 'coral',
    },
  ] satisfies FocusArea[],

  stackGroups: [
    { title: '后端开发', items: ['Java', 'Spring Boot', 'Spring MVC', 'MyBatis', 'Maven'] },
    { title: '响应式与通信', items: ['WebFlux', 'Reactor', 'Netty', 'SSE', 'WebSocket'] },
    { title: 'AI 应用', items: ['Spring AI', 'ChatClient', 'Function Calling', 'Agent', 'OCR'] },
    { title: '应用与跨端', items: ['Android', 'UniApp', 'Vue 3', '微信小程序', 'HarmonyOS'] },
    { title: '数据与工程', items: ['MySQL', 'Redis', 'Docker', 'Nginx', 'Linux', 'Git'] },
    { title: '安全与认证', items: ['JWT', 'CAS', 'OpenID', 'HMAC-SHA256', 'HTTPS'] },
  ],

  //目前的前端排版 三个projects相关信息最佳
  projects: [
    {
      eyebrow: 'FEATURED · FULL STACK',
      title: '校园智能失物招领系统',
      description: '从后端、跨端产品到 Agent 助手的完整工程实践，围绕真实校园场景解决信息发布、检索与隐私保护问题。',
      highlights: ['5 万请求回源率 0.22%', '图片上传 P50 约降低 50%', 'Agent 全链路审计与异步落库'],
      tags: ['Spring Boot', 'Spring AI', 'Redis', 'MySQL', 'UniApp'],
      docsUrl: '/projects/hc089ddg/',
      notes: ['/blog/bec8evii/'],
      featured: true,
    },
    {
      eyebrow: 'TOOLING',
      title: 'EasyJava 代码生成器',
      description: '基于 JDBC 元数据与文本模板生成 Spring + MyBatis 工程骨架，让重复的基础代码交给工具。',
      highlights: ['可扩展 Builder 设计', '生成统一响应与分页工具'],
      tags: ['Java', 'JDBC', 'MyBatis', 'Maven'],
      featured: true,
    },
    {
      eyebrow: 'YOU ARE HERE',
      title: "Jason's Blog",
      description: '基于 VuePress 构建的个人技术主页与知识沉淀空间，从视觉设计到部署维护持续迭代。',
      highlights: ['静态站点与本地搜索', '深浅色与响应式体验'],
      tags: ['VuePress', 'Vue 3', 'Nginx'],
    },
  ] satisfies ProjectItem[],

  timeline: [
    {
      period: '2026.08 - NOW',
      title: 'TCL TV',
      subtitle: 'Android 应用开发实习',
      description: '进入 Android 与大屏应用开发场景，持续拓展客户端工程能力。',
    },
    {
      period: '2025.11 - 2026.05',
      title: '校园智能失物招领系统',
      subtitle: '独立设计与开发',
      description: '完成后端、跨端、AI Agent、性能优化与部署的端到端实践。',
    },

  ] satisfies TimelineItem[],

  articles: [
    {
      category: '响应式编程',
      title: 'Java 响应式编程与 Reactor 完整体系',
      description: '从 Reactive Streams 到 Flux、Mono、线程调度与生产级 SSE。',
      link: '/blog/ei3989az/',
    },
    {
      category: '系统设计',
      title: 'SSE：一种轻量化服务器推送方案',
      description: '理解协议格式、连接链路以及 Spring 中的落地方式。',
      link: '/blog/bec8evii/',
    },
    {
      category: '工程实践',
      title: 'GitHub 开源贡献 fork 与 PR 完整指南',
      description: '从 fork、同步上游到提交 PR，理清三个仓库各自的职责。',
      link: '/blog/gkwkkmcl/',
    },
  ] satisfies ArticleItem[],
}

