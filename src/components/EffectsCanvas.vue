<script setup lang="ts">
import { onBeforeUnmount, onMounted, shallowRef } from 'vue'
import { useCanvasFx } from '@/composables/useCanvasFx'

const canvasRef = shallowRef<HTMLCanvasElement | null>(null)
const fx = useCanvasFx()

onMounted(() => {
  fx.attachCanvas(canvasRef.value)
  window.addEventListener('resize', fx.resizeCanvas, { passive: true })
  document.addEventListener('visibilitychange', fx.handleVisibilityChange)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', fx.resizeCanvas)
  document.removeEventListener('visibilitychange', fx.handleVisibilityChange)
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
