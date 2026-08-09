---
pageLayout: home
externalLinkIcon: false
config:
  -
    type: hero
    hero:
      name: Jason's Blog
      tagline: 记录与沉淀
      text: 一个简约、专注的技术博客，分享开发经验、学习笔记与思考。
      actions:
        -
          theme: brand
          text: 开始阅读 →
          link: /blog/
        -
          theme: alt
          text: Github
          link: https://github.com/
  -
    type: custom
---

<div class="home-projects">
  <h2 class="projects-title">项目展示</h2>
  <p class="projects-desc">我在做的一些项目，点击查看从设计、实现到部署的完整过程文档。</p>

  <ProjectCard
    title="my-blog 个人博客"
    desc="基于 VuePress 2 + vuepress-theme-plume 的静态博客，毛玻璃简约风格，也就是你正在浏览的这个网站。包含从界面设计到部署上线的完整过程文档。"
    img="/projects/my-blog-cover.svg"
    tags="VuePress, Nginx, rsync"
    link="/projects/my-blog/"
    link-text="查看过程文档"
  />

  <ProjectCard
    title="更多项目"
    desc="更多项目持续更新中……你也可以在 docs/projects/ 目录下为新项目编写过程文档，并在这里添加一张展示卡片。"
    icon="🚀"
    link="/projects/"
    link-text="全部项目"
  />
</div>
