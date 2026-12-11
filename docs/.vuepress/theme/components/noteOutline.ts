import type { MenuItem } from 'vuepress-theme-plume/composables'

export function outlineEntries(items: MenuItem[], depth = 0): { item: MenuItem, depth: number }[] {
  return items.flatMap(item => [{ item, depth }, ...outlineEntries(item.children ?? [], depth + 1)])
}
