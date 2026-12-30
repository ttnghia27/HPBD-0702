<script setup lang="ts">
import { ArrowUp } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { useAppPreferences } from '@/composables/useAppPreferences'

const { prefersReducedMotion } = useAppPreferences()

function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: prefersReducedMotion.value ? 'auto' : 'smooth',
  })
}
</script>

<template>
  <footer class="flex flex-col items-center gap-4 text-center">
    <Button
      type="button"
      variant="outline"
      class="border-blush-300 bg-cream-50 text-cocoa-900 hover:bg-blush-50 min-h-11 touch-manipulation rounded-full px-6 py-2.5 active:scale-95"
      @click="scrollToTop"
    >
      <ArrowUp class="text-primary size-4" />
      Trở lại đầu trang
    </Button>
  </footer>
</template>
