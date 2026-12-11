# Jason's Blog

基于 VuePress 2、Vue 3 和 vuepress-theme-plume 的个人技术主页与博客，记录 Java 后端、Agent 与 Android 应用开发实践。

## 项目边界

本仓库保留 VuePress 页面入口、Vue 组件、样式、界面静态素材和构建配置。公开笔记、评论和工作台由 Rust 后端提供数据。历史文章地址由 `docs/.vuepress/theme/data/legacyNoteRoutes.json` 映射到阅读器。

原始 Markdown、文章附件和旧版资料位于同级 `../Blog-content/`。日常前端开发和构建可以独立进行。需要同时打包归档中的静态项目详页、演示和 Spring AI 专栏入口时，使用后端项目的 `scripts/build-reader.mjs`。

## 开发与构建

Node.js 版本要求：`^20.19.0 || >=22.0.0`。

```sh
npm ci
npm run docs:dev       # 本地开发
npm run docs:check     # 检查 Markdown frontmatter
npm run docs:build     # 构建至 docs/.vuepress/dist
npm run docs:preview   # 预览生产构建
```

开发和构建前自动校验前端页面入口的 Markdown 元数据。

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
| `/en/` | 英文 locale 占位 |

导航见 `docs/.vuepress/navbar.ts`，文章集合见 `docs/.vuepress/collections.ts`。

## 首页与视觉体系

- 视觉为「纸张手帐」风格：米白纸底、墨绿强调色、宋体与 Georgia 混排、纸页投影；支持深浅主题切换，并遵循减少动态偏好。
- 颜色与字体按页面分区定义：文章正文用 `note-reading.css` 的 `--reading-*`，笔记、项目和工作台用 `journal.css` 的 `--journal-*`，首页用 `PersonalHome.vue` 内的变量；`custom.css` 只保留兜底令牌、选中色、滚动条和页面切换过渡。

| 文件 | 用途 |
| --- | --- |
| `docs/.vuepress/theme/components/PersonalHome.vue` | 首页布局与交互 |
| `docs/.vuepress/theme/home/` | 首页的书签列表、明信片与发布活跃图 |
| `docs/.vuepress/theme/data/home.ts` | 个人资料、引言与明信片文案 |
| `docs/.vuepress/theme/data/workspace.ts` | 公开笔记与站点数据的获取与状态 |
| `docs/.vuepress/theme/data/legacyNoteRoutes.json` | 历史文章地址到阅读器 slug 的映射 |
| `docs/.vuepress/public/journal-cat.webp` | 头像与站点 logo |
| `docs/.vuepress/public/journal/icons.svg` | 全站图标 `<symbol>` 集合 |

修改 `home.ts` 中的 `profile.jobStatus.visible` 为 `true` 即可显示求职状态，通过 `text` 修改内容。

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
- `theme/components/NoteIndex.vue`：只服务 `/blog/` 列表页的旧索引。
- `theme/home/TerminalPortrait.vue`、`theme/home/NoteTopicLinks.vue`：未被导入的首页子组件。
- `public/avatar.svg`、`journal-mountains.webp`、`olive-study.webp`、`remote-desk.webp`、`projects/my-blog-cover.svg`：无引用的旧头像与早期配图。
- `public/git_协同规范图.png`、`git协同规范图2.png`、`git状态转移图.jpg`、`ssh-key-cmd.png` 与 `docs/增强型人工智能.png`：未被任何页面引用的图片。
- `custom.css` 中的黛蓝 / 毛玻璃色板、首页光晕、噪点、`.vp-posts`、`.vp-profile`、`.vp-sidebar`、`.vp-home-hero`、`.vp-card-wrapper`、`.home-projects` 段落：选择器已匹配不到任何页面。
- `package.json` 中未被使用的 `katex` 与 `ogl` 依赖（数学公式与 WebGL 背景特效均未启用）。

`.idea/`、`.obsidian/` 与 `.DS_Store` 已加入 `.gitignore` 并从版本控制中移除。

## 部署

`deploy.sh`（`npm run deploy`）是旧静态站同步脚本。当前线上由 Rust 后端和 Nginx 发行目录提供服务。脚本不指定密钥路径，认证由执行部署的终端所使用的 SSH 配置与 agent 管理。

在本机 `~/.ssh/config` 中同时匹配域名和脚本使用的 IP：

```sshconfig
Host jasonzhang.net.cn 82.157.2.25
  AddKeysToAgent yes
  IdentityFile ~/.ssh/82.157.2.25_id_ed25519
```

可在部署终端执行 `ssh-add ~/.ssh/82.157.2.25_id_ed25519` 加载服务器密钥，并用 `ssh-add -l` 查看。agent 重启或密钥被移除后可能需要重新加载；`AddKeysToAgent yes` 不会在读取配置时立即加载密钥。

部署前核对目标服务器与远端目录；脚本含 `rsync --delete`，会移除目标目录内不在构建产物中的文件（指定排除项除外）。

部署后通过 `SITE_URL`（默认 `https://jasonzhang.net.cn`）验证首页与管理端，跟随重定向并要求最终返回 200。SSH 同步仍使用服务器 IP。不要用 HTTPS IP 地址代替域名验证：证书可能只覆盖域名；也不要通过 `curl -k` 跳过证书校验。同步完成后的验证失败不代表文件同步已回滚。

仓库没有可用的默认 GitHub Pages 工作流，不应按旧模板假设推送后会自动部署。
