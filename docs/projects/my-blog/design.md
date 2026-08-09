---
title: 界面设计
createTime: 2026/08/08 22:00:00
permalink: /projects/my-blog/design/
---

# 界面设计

本站采用「简约 + 毛玻璃（Glassmorphism）」的设计风格。

## 配色

黛蓝莫兰迪色系（低饱和蓝灰），明暗双模式各一套：

| 场景 | 主色 | 辅色 |
| --- | --- | --- |
| 浅色模式 | `#3f5d7d` | `#56789c` / `#7f9cb8` |
| 深色模式 | `#a8c3e0` | `#86a7cc` / `#6889b3` |

## 毛玻璃实现

核心 CSS（定义于 `docs/.vuepress/theme/styles/custom.css`）：

```css
.vp-posts .vp-post-item {
  background-color: rgb(255 255 255 / 0.58);
  backdrop-filter: saturate(180%) blur(18px);
  border: 1px solid rgb(15 23 42 / 0.06);
  border-radius: 14px;
}
```

应用位置：导航栏、文章卡片、个人资料卡片、移动端侧边栏、首页项目卡片。

## 首页氛围背景

首页 Hero 区域使用纯 CSS 的缓动光晕（`radial-gradient` + `blur` + `animation`），无 JS 动态特效，简约且零性能开销。
