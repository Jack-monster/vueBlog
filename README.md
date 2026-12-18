# Jason's Blog

基于 VuePress 2、Vue 3 和 vuepress-theme-plume 的个人技术主页与博客，记录 Java 后端、Agent 与 Android 应用开发实践。

## 项目边界

本仓库保留 VuePress 页面入口、Vue 组件、样式、界面静态素材和构建配置。公开笔记、评论和工作台由 Rust 后端提供数据。历史文章地址由 `docs/.vuepress/theme/data/legacyNoteRoutes.json` 映射到阅读器。

原始 Markdown、文章附件和旧版资料位于同级 `../Blog-content/`。日常前端开发和构建可以独立进行。项目详页、演示和 Spring AI 专栏的静态入口随前端一起构建。构建时排除 `docs/blog/**` 下的历史正文，保留旧地址的阅读器入口。

## 开发与构建

Node.js 版本要求：`^20.19.0 || >=22.0.0`。

```sh
npm ci
npm run docs:dev       # 本地开发
npm run docs:check     # 检查 Markdown frontmatter
npm run docs:build     # 构建至 docs/.vuepress/dist
npm run docs:preview   # 预览生产构建
```

前端开发与预览默认使用 `http://127.0.0.1:4175/`。本地接口默认为同主机的 `4318/api/v1`，线上使用同源 `/api/v1`，可用 `VITE_API_BASE_URL` 覆盖。启动前端前请单独启动已有的博客服务。

停止开发服务请使用 **Ctrl+C**。Ctrl+Z 仅挂起进程，端口仍被占用；在原终端用 `jobs` 查看，使用 `fg %任务编号` 恢复对应服务后再按 Ctrl+C。不要让开发服务与清理 `.temp` 的生产构建同时运行。

## 目录与路由

| 路径 | 内容 |
| --- | --- |
| `/` | 中文首页，`docs/README.md` 挂载 `PersonalHome` |
| `/notebook/` | 动态笔记阅读器，由后端 `/public` 数据渲染 |
| `/workspace/` | 写作工作台 |
| `/projects/` | 项目档案；`/projects/<hash>/` 由 `ProjectDossier` 动态加载 |
| `/about/` | 个人资料 |
| `/SpringAI/` | Spring AI 专栏集合（`docs/Spring AI 开发记录/`） |
| `/blog/<slug>/` | 由 Markdown frontmatter 中的 `permalink` 生成的静态页面；历史地址经 `legacyNoteRoutes.json` 重定向到阅读器 |
| `/blog/`、`/blog/tags/`、`/blog/archives/` | 笔记索引、标签和归档，共用公开笔记接口 |

导航见 `docs/.vuepress/navbar.ts`，文章集合见 `docs/.vuepress/collections.ts`。

## 首页与视觉体系

- 视觉为「纸张手帐」风格：米白纸底、墨绿强调色、宋体与 Georgia 混排、纸页投影；仅提供中文浅色界面，遵循系统减少动态偏好。
- 颜色与字体按页面分区定义：文章正文用 `NotebookReader.vue` 的 `--reading-*`，笔记、项目和工作台用 `journal.css` 的 `--journal-*`，首页用 `PersonalHome.vue` 内的变量；`custom.css` 定义站点框架、基础颜色和页面过渡。

| 文件 | 用途 |
| --- | --- |
| `docs/.vuepress/theme/components/PersonalHome.vue` | 首页布局与交互 |
| `docs/.vuepress/theme/home/` | 首页的书签列表、明信片与发布活跃图 |
| `docs/.vuepress/theme/data/home.ts` | 个人资料、引言与明信片文案 |
| `docs/.vuepress/theme/data/workspace.ts` | 公开笔记与站点数据的获取与状态 |
| `docs/.vuepress/theme/data/legacyNoteRoutes.json` | 历史文章地址到阅读器 slug 的映射 |
| `docs/.vuepress/public/journal-cat.webp` | 头像与站点 logo |
| `docs/.vuepress/public/journal/icons.svg` | 全站图标 `<symbol>` 集合 |

首页插画和项目插画位于 `docs/.vuepress/public/journal/`。导航与快捷搜索由 `JournalNav.vue` 提供，按 ⌘K 或 Ctrl+K 搜索公开笔记的标题、标签、系列和摘要。

## 文章格式与渲染排查（2026-09）

元信息必须位于文件开头的 `---` 块内，标签必须是数组：

```yaml
---
title: 示例文章
permalink: /blog/example/
tags: [Java, Redis]
---
```

`tags: GitHub/CLI/gh` 是字符串，会触发主题的 `tags.slice(...).map is not a function`。`scripts/check-frontmatter.mjs` 在开发和构建前检查所有非隐藏目录中的 Markdown，发现问题时输出路径并以非零状态退出。

构建末尾显示 success 不代表中途的 SSR 异常可以忽略；需要同时检查完整日志。`Skipping unsafe file path` 是 Git 插件跳过含 `&` 等特殊字符文件名的元数据读取提示，与标签渲染异常不同。

## 冗余清理记录（2026-12）

已删除确认无引用的文件：

- `theme/components/Custom.vue`：主题模板遗留的 Hello World 示例。
- `theme/components/ProjectCard.vue`：已从 `client.ts` 注销的旧项目卡片，首页改用 `ProjectList`。
- 旧笔记列表已替换，当前 `theme/components/NoteIndex.vue` 负责全部笔记、标签和归档。
- `theme/home/TerminalPortrait.vue`、`theme/home/NoteTopicLinks.vue`：未被导入的首页子组件。
- `public/avatar.svg`、`journal-mountains.webp`、`olive-study.webp`、`remote-desk.webp`、`projects/my-blog-cover.svg`：无引用的旧头像与早期配图。
- `public/git_协同规范图.png`、`git协同规范图2.png`、`git状态转移图.jpg`、`ssh-key-cmd.png` 与 `docs/增强型人工智能.png`：未被任何页面引用的图片。
- `custom.css` 中的黛蓝 / 毛玻璃色板、首页光晕、噪点、`.vp-posts`、`.vp-profile`、`.vp-sidebar`、`.vp-home-hero`、`.vp-card-wrapper`、`.home-projects` 段落：选择器已匹配不到任何页面。
- `package.json` 中未被使用的 `katex` 与 `ogl` 依赖（数学公式与 WebGL 背景特效均未启用）。

`.idea/`、`.obsidian/` 与 `.DS_Store` 已加入 `.gitignore` 并从版本控制中移除。

## 关于和项目的动态数据

页面从 `GET /api/v1/public/site` 读取公开数据，按数组顺序展示。刷新、切换页面或让标签页重新可见都会请求更新。前台打开的公开页面每 60 秒同步一次，失败时保留已加载内容。工作台成功保存也会主动刷新公开数据。

| 字段 | 展示及约定 |
| --- | --- |
| `profile` | 使用现有个人资料对象。姓名、学校、头像、介绍和联系方式显示在关于页。 |
| `timeline[]` | 传 `period`、`title`、`subtitle`、`description`。可选 `projectSlug` 关联项目，缺省时按完全相同的项目标题关联。 |
| `stackGroups[]` | 每组传 `title` 与字符串数组 `items`。新分组使用通用代码图标。 |
| `projects[]` | 沿用现有项目对象，包括 `title`、`description`、`eyebrow`、`tags` 和 `highlights`。无标签和成果时传空数组。`featured: true` 同时显示在首页精选。 |
| `projects[].slug` | 可选的稳定唯一标识，用于分享链接和经历关联。缺省时使用标题，需避免重名，改名会改变链接。 |
| `projects[].coverUrl` | 可选的站内绝对路径或 HTTPS 图片地址，建议横向 2.12∶1。未传或加载失败时使用随站插画。 |
| `projects[].docsUrl`、`sourceUrl`、`notes` | 可选。分别指向已有项目文档、代码仓库和已发布笔记路径数组。 |

新项目自动获得 `/projects/?project=编码后的标识` 档案页，无需添加路由或重新打包。校园项目原地址 `/projects/hc089ddg/` 还包含静态长文，其正文由 `docs/projects/laf/README.md` 维护。新增独立长文可在笔记系统发布并关联，或提供已存在的文档链接。

工作台的「项目管理」提供新增、排序、上传封面、图库选图与恢复默认。「站点资料」分为个人资料、个人经历和技术栈三个页签。上传只将图片加入媒体库，保存项目后封面才对外展示。切换工作台面板会保留当前会话中的编辑内容，刷新页面或退出登录前请保存。

管理端新增写入能力依赖后端升级。请按 [工作台接口与联调清单](contracts/workspace-projects-profile.md) 实施，尤其注意补齐存量项目 slug、完整 Workspace 返回值及封面的公开读取和删除保护。

## GitHub Actions 自动发布

[博客前端流水线](https://github.com/Jack-monster/vueBlog/actions/workflows/frontend.yml) 在发往 main 的 PR 上执行 npm ci、Markdown 检查、生产构建和入口校验。推送至 main 或在 main 手动运行时，独立部署任务下载同一次构建的静态包，核对分支最新提交后串行发布。构建包保留 7 天，不含后端数据库。部署日志会打印回滚编号。

GitHub 的 production 环境只允许 main 分支，环境密钥为 BLOG_HOST（服务器地址）、BLOG_HOST_KEY（经已知可信连接确认的 SSH 主机公钥，格式为算法和公钥两列）、BLOG_DEPLOY_KEY（独立 Ed25519 私钥）。公钥在服务器上限定为 `restrict,command="/usr/bin/python3 -I /usr/local/sbin/vueblog-publish"`，仅允许发送 publish 和 SHA-256 摘要，标准输入为压缩包。服务器端程序来自 `scripts/publish`，由管理员审查后手动安装为 root 所有、权限 0700。修改此程序时须单独同步，流水线不能替换它。

切换后服务器校验失败将自动回退。公网校验在切换后独立执行，失败时先检查线上状态，再决定是否使用日志编号回滚。若要重新上线已回滚的版本，在 Actions 中对 main 手动运行。长期回退应将修复或撤销提交合入 main。

## 本地发布与回滚

安装锁定依赖后，在仓库根目录执行以下命令。首次连接需已核对服务器 SSH 主机指纹，且本机 SSH 配置或 agent 能以非交互方式认证。默认主机为 `root@jasonzhang.net.cn`，可用 `BLOG_SSH_HOST` 指定相同服务器的 SSH 别名。

```sh
npm ci
npm run deploy
# 如需恢复某次发布前的版本，使用该次命令输出的编号
npm run rollback -- 发布编号
```

`scripts/release.sh` 发布当前工作区的完整前端，包含未提交的修改。它先检查 Markdown、构建同源 API 版本、打包并经 SSH 上传，再由服务器 Python 3 校验 SHA-256、核对原有页面入口。发布仅在 `/www/wwwroot/jason-blog-releases/` 内操作，线上目录从 Nginx 配置读取。服务端依赖支持 `tarfile` 数据过滤的 Python、Linux 的 `renameat2` 和 curl。

切换使用同一文件系统内的原子目录交换，旧版保存在 `before-发布编号`。切换前后通过本机 Nginx 核对 HTTPS 页面、脚本和公开接口。切换后校验异常会自动换回旧版，手动回滚也会先保留当前版本。部署不会重启服务、修改 Nginx 配置或迁移数据库。旧版本保留供回滚，定期检查磁盘使用量。

发布后从公网打开 [关于](https://jasonzhang.net.cn/about/) 和 [项目](https://jasonzhang.net.cn/projects/)，检查插画、项目筛选和详情跳转。Git 推送不会自动发布。
