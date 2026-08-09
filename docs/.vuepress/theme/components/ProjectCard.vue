<script setup lang="ts">
/**
 * 项目展示卡片（首页「项目展示」区使用）
 *
 * 用法（在 docs/README.md 的 type: custom 区块下方）：
 * <ProjectCard
 *   title="项目名称"
 *   desc="项目简介……"
 *   img="/projects/cover.png"       封面图（可选，不传则显示 icon）
 *   icon="🚀"                       无封面时的替代图标（可选）
 *   tags="Vue, Nginx"               标签，逗号分隔（可选）
 *   link="/projects/xxx/"           点击跳转的项目文档地址
 *   linkText="查看过程文档"          链接文字（可选）
 * />
 */
import { computed, onBeforeUnmount, onMounted, useTemplateRef } from 'vue'

const props = defineProps<{
  title: string
  desc?: string
  img?: string
  icon?: string
  tags?: string
  link?: string
  linkText?: string
}>()

const tagList = computed(() =>
  (props.tags ?? '').split(/[,，]/).map(t => t.trim()).filter(Boolean),
)

/* 滚动显现 */
const card = useTemplateRef<HTMLElement>('card')
let observer: IntersectionObserver | undefined

onMounted(() => {
  const el = card.value
  if (!el || typeof IntersectionObserver === 'undefined')
    return
  observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      el.classList.add('is-visible')
      observer?.disconnect()
    }
  }, { threshold: 0.12 })
  observer.observe(el)
})

onBeforeUnmount(() => observer?.disconnect())

/* 光标光晕 */
function onPointerMove(e: PointerEvent) {
  const el = card.value
  if (!el)
    return
  const rect = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${e.clientX - rect.left}px`)
  el.style.setProperty('--my', `${e.clientY - rect.top}px`)
}
</script>

<template>
  <component
    :is="link ? 'a' : 'div'"
    :href="link"
    ref="card"
    class="project-card"
    @pointermove="onPointerMove"
  >
    <div class="project-cover">
      <img v-if="img" :src="img" :alt="title" loading="lazy">
      <span v-else class="project-icon">{{ icon || '📦' }}</span>
    </div>
    <div class="project-body">
      <h3 class="project-title">
        {{ title }}
      </h3>
      <p v-if="desc" class="project-desc">
        {{ desc }}
      </p>
      <div class="project-footer">
        <span v-if="tagList.length" class="project-tags">
          <span v-for="tag in tagList" :key="tag" class="project-tag">{{ tag }}</span>
        </span>
        <span v-if="link" class="project-link">
          {{ linkText || '查看过程文档' }}
          <span class="arrow">→</span>
        </span>
      </div>
    </div>
  </component>
</template>

<style scoped>
.project-card {
  position: relative;
  display: flex;
  gap: 24px;
  align-items: stretch;
  width: 100%;
  padding: 20px;
  margin: 0 0 20px;
  color: inherit;
  text-decoration: none !important;
  background-color: var(--glass-bg);
  -webkit-backdrop-filter: var(--glass-blur);
  backdrop-filter: var(--glass-blur);
  border: 1px solid var(--glass-border);
  border-radius: var(--glass-radius);
  box-shadow: var(--glass-highlight), var(--glass-shadow);
  /* 滚动显现：初始隐藏 */
  opacity: 0;
  transform: translateY(26px);
  transition:
    opacity 0.7s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.7s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.35s,
    border-color 0.35s,
    background-color 0.35s;
}

.project-card.is-visible {
  opacity: 1;
  transform: translateY(0);
}

.project-card.is-visible:hover {
  background-color: var(--glass-bg-strong);
  border-color: rgb(127 156 184 / 0.35);
  box-shadow: var(--glass-highlight), var(--glass-shadow-hover);
  transform: translateY(-4px);
  transition:
    transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.35s,
    border-color 0.35s,
    background-color 0.35s;
}

/* 光标光晕 */
.project-card::after {
  position: absolute;
  inset: 0;
  pointer-events: none;
  content: "";
  background: radial-gradient(
    280px circle at var(--mx, 50%) var(--my, 50%),
    rgb(127 156 184 / 0.13),
    transparent 65%
  );
  border-radius: inherit;
  opacity: 0;
  transition: opacity 0.4s;
}

.project-card:hover::after {
  opacity: 1;
}

/* ---------- 封面 ---------- */
.project-cover {
  position: relative;
  flex-shrink: 0;
  width: 240px;
  overflow: hidden;
  background: linear-gradient(135deg, #56789c, #3f5d7d);
  border: 1px solid var(--glass-border);
  border-radius: 10px;
  aspect-ratio: 16 / 10;
}

.project-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
}

.project-card:hover .project-cover img {
  transform: scale(1.05);
}

.project-icon {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 42px;
}

/* ---------- 内容 ---------- */
.project-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  padding: 4px 0;
}

.project-title {
  margin: 0 0 8px;
  font-size: 20px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--vp-c-text-1);
  transition: color 0.25s;
}

.project-card:hover .project-title {
  color: var(--vp-c-brand-1);
}

.project-desc {
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  font-size: 14.5px;
  line-height: 1.7;
  color: var(--vp-c-text-2);
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.project-footer {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  margin-top: auto;
  padding-top: 14px;
}

.project-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.project-tag {
  padding: 2px 10px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--vp-c-brand-1);
  background-color: var(--vp-c-brand-soft);
  border-radius: 20px;
}

.project-link {
  margin-left: auto;
  font-size: 14px;
  font-weight: 500;
  color: var(--vp-c-brand-1);
  white-space: nowrap;
}

.project-link .arrow {
  display: inline-block;
  transition: transform 0.3s;
}

.project-card:hover .project-link .arrow {
  transform: translateX(4px);
}

/* ---------- 移动端 ---------- */
@media (max-width: 640px) {
  .project-card {
    flex-direction: column;
    gap: 16px;
  }

  .project-cover {
    width: 100%;
  }
}

/* ---------- 减少动态偏好 ---------- */
@media (prefers-reduced-motion: reduce) {
  .project-card {
    opacity: 1;
    transform: none;
    transition: none;
  }

  .project-card::after {
    display: none;
  }
}
</style>
