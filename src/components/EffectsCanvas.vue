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

let resizeRafId = 0

function handleResize() {
  if (resizeRafId) return
  resizeRafId = window.requestAnimationFrame(() => {
    resizeRafId = 0
    fx.resizeCanvas()
  })
}

onMounted(() => {
  fx.attachCanvas(canvasRef.value)
  window.addEventListener('resize', handleResize, { passive: true })
})

onBeforeUnmount(() => {
  if (resizeRafId) window.cancelAnimationFrame(resizeRafId)
  window.removeEventListener('resize', handleResize)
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
