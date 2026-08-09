<script setup lang="ts">
/**
 * 自定义 Layout：在主题 Layout 的基础上，
 * 通过 layout-top 插槽注入首页 Hero 特效切换器（彩蛋功能）
 */
import { Layout } from 'vuepress-theme-plume/client'
import HeroEffectSwitcher from '../components/HeroEffectSwitcher.vue'
</script>

<template>
  <Layout>
    <template #layout-top>
      <HeroEffectSwitcher />
    </template>
  </Layout>
</template>
