import type { Ref } from 'vue'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useAppPreferences } from './useAppPreferences'

export interface ScrollRevealOptions {
  threshold?: number
  rootMargin?: string
}

/**
 * Reveal 1 lần khi phần tử đi vào vùng nhìn thấy, tự gọi unobserve()
 * ngay sau khi hiện để không giữ listener/observer dư thừa.
 */
export function useScrollReveal(
  targetRef: Ref<HTMLElement | null>,
  options: ScrollRevealOptions = {},
) {
  const { effectsEnabled, prefersReducedMotion } = useAppPreferences()
  const isVisible = ref(false)
  let observer: IntersectionObserver | null = null

  function revealAndCleanup() {
    isVisible.value = true
    observer?.disconnect()
    observer = null
  }

  watch([effectsEnabled, prefersReducedMotion], ([enabled, reduced]) => {
    if ((!enabled || reduced) && !isVisible.value) {
      revealAndCleanup()
    }
  })

  onMounted(() => {
    const el = targetRef.value
    if (
      !el ||
      !effectsEnabled.value ||
      prefersReducedMotion.value ||
      typeof IntersectionObserver === 'undefined'
    ) {
      isVisible.value = true
      return
    }

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            revealAndCleanup()
            break
          }
        }
      },
      {
        threshold: options.threshold ?? 0.12,
        rootMargin: options.rootMargin ?? '0px 0px -32px 0px',
      },
    )
    observer.observe(el)
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    observer = null
  })

  return {
    isVisible,
  }
}
