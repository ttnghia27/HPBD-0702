<script setup lang="ts">
import { onBeforeUnmount, onMounted, shallowRef, watch } from 'vue'
import { useAppPreferences } from '@/composables/useAppPreferences'
import { useCanvasFx } from '@/composables/useCanvasFx'

const canvasRef = shallowRef<HTMLCanvasElement | null>(null)
const fx = useCanvasFx()
const { canAnimate, effectsEnabled, prefersReducedMotion } = useAppPreferences()

watch(canAnimate, (active) => {
  if (active) {
    fx.resumeLoop()
  } else {
    fx.stopLoop()
    if (!effectsEnabled.value || prefersReducedMotion.value) {
      fx.clearAllParticles()
    }
  }
})

onMounted(() => {
  fx.attachCanvas(canvasRef.value)
  window.addEventListener('resize', fx.resizeCanvas, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', fx.resizeCanvas)
  fx.attachCanvas(null)
})
</script>

<template>
  <canvas
    ref="canvasRef"
    class="pointer-events-none fixed inset-0 z-50 h-dvh w-full"
    aria-hidden="true"
  />
</template>
