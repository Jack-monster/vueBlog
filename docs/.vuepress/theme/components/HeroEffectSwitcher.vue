<script setup lang="ts">
/**
 * 首页 Hero 背景特效切换器（彩蛋功能）
 *
 * - 默认「极光」：纯 CSS 黛蓝氛围光晕（简约，无性能开销）
 * - 「光环 / 流光」：主题内置的 WebGL 特效，作为彩蛋保留
 * - 选择结果保存在 localStorage，仅对首页生效
 */
import { computed, onMounted, ref, watch } from 'vue'
import { usePageFrontmatter, useRouteLocale } from 'vuepress/client'
import Orb from 'vuepress-theme-plume/components/background/Orb.vue'
import Iridescence from 'vuepress-theme-plume/components/background/Iridescence.vue'

const EFFECTS = ['aurora', 'orb', 'iridescence'] as const
type EffectName = typeof EFFECTS[number]
const STORAGE_KEY = 'hero-effect'

const frontmatter = usePageFrontmatter()
const isHome = computed(() => (frontmatter.value as Record<string, any>).pageLayout === 'home')

const routeLocale = useRouteLocale()
const isEn = computed(() => routeLocale.value === '/en/')

const labels = computed<Record<EffectName, string>>(() =>
  isEn.value
    ? { aurora: 'Aurora', orb: 'Orb', iridescence: 'Flow' }
    : { aurora: '极光', orb: '光环', iridescence: '流光' },
)

const current = ref<EffectName>('aurora')

const effectComponent = computed(() => {
  if (current.value === 'orb')
    return Orb
  if (current.value === 'iridescence')
    return Iridescence
  return null
})

const effectProps = computed(() => {
  if (current.value === 'orb') {
    return { hue: 215, hoverIntensity: 0.15, rotateOnHover: true }
  }
  if (current.value === 'iridescence') {
    return {
      color: { light: [0.62, 0.71, 0.82], dark: [0.42, 0.52, 0.66] },
      speed: 0.6,
      amplitude: 0.12,
      mouseReact: true,
    }
  }
  return {}
})

function select(name: EffectName) {
  current.value = name
  try {
    localStorage.setItem(STORAGE_KEY, name)
  }
  catch { /* ignore */ }
}

onMounted(() => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as EffectName | null
    if (saved && (EFFECTS as readonly string[]).includes(saved))
      current.value = saved
  }
  catch { /* ignore */ }
})

// 选中 WebGL 特效时，在 <html> 上打标记，用于隐藏纯 CSS 极光背景
watch(current, (val) => {
  if (typeof document === 'undefined')
    return
  if (val === 'aurora')
    delete document.documentElement.dataset.heroEffect
  else
    document.documentElement.dataset.heroEffect = val
}, { immediate: true })
</script>

<template>
  <div v-if="isHome" class="hero-effect">
    <div class="hero-effect-layer" aria-hidden="true">
      <component :is="effectComponent" v-if="effectComponent" v-bind="effectProps" />
    </div>

    <div class="hero-effect-switcher" role="group" aria-label="hero effect">
      <button
        v-for="name in EFFECTS"
        :key="name"
        type="button"
        :class="{ active: current === name }"
        @click="select(name)"
      >
        {{ labels[name] }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.hero-effect-layer {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.hero-effect-switcher {
  position: absolute;
  top: 84px;
  right: 28px;
  z-index: 5;
  display: flex;
  gap: 4px;
  padding: 4px;
  background-color: var(--glass-bg);
  -webkit-backdrop-filter: var(--glass-blur);
  backdrop-filter: var(--glass-blur);
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  box-shadow: var(--glass-shadow);
  opacity: 0.55;
  transition: opacity 0.3s;
}

.hero-effect-switcher:hover {
  opacity: 1;
}

.hero-effect-switcher button {
  padding: 4px 14px;
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
  cursor: pointer;
  background: transparent;
  border: none;
  border-radius: 999px;
  transition: color 0.25s, background-color 0.25s;
}

.hero-effect-switcher button:hover:not(.active) {
  color: var(--vp-c-brand-1);
  background-color: var(--vp-c-brand-soft);
}

.hero-effect-switcher button.active {
  color: #fff;
  background-color: var(--vp-c-brand-1);
}

[data-theme="dark"] .hero-effect-switcher button.active {
  color: #101318;
}

@media (max-width: 640px) {
  .hero-effect-switcher {
    top: 72px;
    right: 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-effect-switcher {
    transition: none;
  }
}
</style>
