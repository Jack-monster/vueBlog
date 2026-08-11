---
title: 项目文档
createTime: 2026/08/08 22:00:00
permalink: /projects/
---

这里收录了我的各个项目从设计、实现到部署的完整过程文档。

## 项目列表

- [my-blog 个人博客](./my-blog/) — 基于 VuePress 的静态博客，本站的完整搭建过程
- [LostAndFound 失误招领后端](./laf/) — 基于Spring Boot、MySql、Redis以及Spring AI 实现的智能招领后端程序

## 如何新增一个项目的文档

1. 在 `docs/projects/` 下新建以项目名命名的目录，例如 `docs/projects/my-app/`
2. 在该目录中编写 markdown 文档，所有文件的 `permalink` 必须以 `/projects/` 开头，例如：

```markdown
---
title: 项目介绍
permalink: /projects/my-app/
---
```

3. 侧边栏会根据目录结构自动生成（`sidebar: 'auto'`），然后在首页「项目展示」区或导航栏添加指向 `/projects/my-app/` 的链接即可。
