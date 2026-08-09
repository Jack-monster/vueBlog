---
pageLayout: home
externalLinkIcon: false
config:
  -
    type: hero
    hero:
      name: Jason's Blog
      tagline: Records & Insights
      text: A minimalist tech blog sharing development experience, notes and thoughts.
      actions:
        -
          theme: brand
          text: Start Reading →
          link: /en/blog/
        -
          theme: alt
          text: Github
          link: https://github.com/
  -
    type: custom
---

<div class="home-projects">
  <h2 class="projects-title">Projects</h2>
  <p class="projects-desc">Some of my projects. Click a card to read the full process docs from design to deployment.</p>

  <ProjectCard
    title="my-blog"
    desc="A static blog built with VuePress 2 + vuepress-theme-plume, glassmorphism minimalist style — the very site you are browsing, with full docs from UI design to deployment."
    img="/projects/my-blog-cover.svg"
    tags="VuePress, Nginx, rsync"
    link="/en/projects/my-blog/"
    link-text="Read the docs"
  />

  <ProjectCard
    title="More Projects"
    desc="More projects coming soon. Write process docs under docs/en/projects/ and add a showcase card here."
    icon="🚀"
    link="/en/projects/"
    link-text="All projects"
  />
</div>
