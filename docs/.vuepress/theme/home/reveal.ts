import type { ObjectDirective } from 'vue'

let observer: IntersectionObserver | undefined
const repeat = new WeakSet<HTMLElement>()

// 观察占位元素。木签绕孔摆动时，观察边界和链接的点击范围都保持稳定。
export const vReveal: ObjectDirective<HTMLElement, boolean | undefined> = {
  mounted(element, binding) {
    if (binding.value === false || !('IntersectionObserver' in window)) return
    observer ??= new IntersectionObserver(entries => {
      for (const entry of entries) {
        const target = entry.target as HTMLElement
        if (entry.isIntersecting && entry.intersectionRatio >= .12) {
          target.dataset.reveal = 'shown'
          if (!repeat.has(target)) observer?.unobserve(target)
        } else if (!entry.isIntersecting && repeat.has(target)) {
          target.dataset.reveal = 'waiting'
        }
      }
    }, { threshold: [0, .12] })
    if (binding.modifiers.repeat) repeat.add(element)
    element.dataset.reveal = 'waiting'
    observer.observe(element)
  },
  unmounted(element) {
    observer?.unobserve(element)
  },
}
