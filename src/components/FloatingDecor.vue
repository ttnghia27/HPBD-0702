<script setup lang="ts">
import type { Component } from 'vue'
import { Heart, Sparkles, Star } from '@lucide/vue'
import { computed } from 'vue'
import { useAppPreferences } from '@/composables/useAppPreferences'

interface DecorParticle {
  id: number
  icon?: Component
  left: string
  size: number
  duration: number
  delay: number
  sway: string
  opacity: number
  colorClass: string
  desktopOnly?: boolean
  richOnly?: boolean
}

withDefaults(
  defineProps<{
    density?: 'light' | 'rich'
  }>(),
  {
    density: 'rich',
  },
)

const { effectsEnabled, prefersReducedMotion, isPageVisible } =
  useAppPreferences()

const shouldRender = computed(
  () => effectsEnabled.value && !prefersReducedMotion.value,
)

const playState = computed(() => (isPageVisible.value ? 'running' : 'paused'))

const PARTICLES: readonly DecorParticle[] = [
  {
    id: 1,
    left: '8%',
    size: 15,
    duration: 18,
    delay: -2,
    sway: '26px',
    opacity: 0.5,
    colorClass: 'bg-blush-200',
  },
  {
    id: 2,
    icon: Heart,
    left: '22%',
    size: 14,
    duration: 20,
    delay: -8,
    sway: '-22px',
    opacity: 0.4,
    colorClass: 'text-blush-300 fill-blush-200',
  },
  {
    id: 3,
    left: '68%',
    size: 16,
    duration: 19,
    delay: -5,
    sway: '-24px',
    opacity: 0.48,
    colorClass: 'bg-cream-200',
    desktopOnly: true,
  },
  {
    id: 4,
    icon: Sparkles,
    left: '86%',
    size: 13,
    duration: 21,
    delay: -12,
    sway: '-18px',
    opacity: 0.48,
    colorClass: 'text-cream-400',
    desktopOnly: true,
  },
  {
    id: 5,
    icon: Star,
    left: '38%',
    size: 12,
    duration: 22,
    delay: -9,
    sway: '18px',
    opacity: 0.46,
    colorClass: 'text-cream-400 fill-cream-300',
    desktopOnly: true,
    richOnly: true,
  },
]

const TWINKLES = [
  {
    id: 1,
    left: '10%',
    top: '18%',
    size: 6,
    duration: 3.6,
    delay: 0,
    color: '#FDE4A6',
    desktopOnly: false,
  },
  {
    id: 2,
    left: '80%',
    top: '16%',
    size: 6,
    duration: 4.2,
    delay: -1.8,
    color: '#FDE4A6',
    desktopOnly: false,
  },
  {
    id: 3,
    left: '24%',
    top: '78%',
    size: 5,
    duration: 3.8,
    delay: -1.1,
    color: '#F9B5C4',
    desktopOnly: true,
  },
] as const
</script>

<template>
  <div
    v-if="shouldRender"
    class="decor-layer pointer-events-none fixed inset-0 z-0 overflow-hidden select-none [contain:strict]"
    aria-hidden="true"
  >
    <span
      v-for="dot in TWINKLES"
      :key="`t-${dot.id}`"
      class="motion-safe-anim absolute rounded-full"
      :class="[dot.desktopOnly ? 'hidden sm:block' : '', playState === 'running' ? 'will-change-transform' : '']"
      :style="{
        left: dot.left,
        top: dot.top,
        width: `${dot.size}px`,
        height: `${dot.size}px`,
        backgroundColor: dot.color,
        animation: `twinkle-star ${dot.duration}s ease-in-out ${dot.delay}s infinite`,
        animationPlayState: playState,
      }"
    />

    <template v-for="p in PARTICLES" :key="p.id">
      <span
        v-if="!p.richOnly || density === 'rich'"
        class="motion-safe-anim absolute bottom-0"
        :class="[p.desktopOnly ? 'hidden sm:block' : '', playState === 'running' ? 'will-change-transform' : '']"
        :style="{
          left: p.left,
          '--decor-sway': p.sway,
          '--decor-opacity': p.opacity,
          animation: `drift-up ${p.duration}s linear ${p.delay}s infinite`,
          animationPlayState: playState,
        }"
      >
        <span
          v-if="!p.icon"
          class="block rounded-[70%_30%_70%_30%]"
          :class="p.colorClass"
          :style="{ width: `${p.size}px`, height: `${p.size * 0.72}px` }"
        />
        <component
          :is="p.icon"
          v-else
          :class="p.colorClass"
          :size="p.size"
          :stroke-width="1.6"
        />
      </span>
    </template>
  </div>
</template>

<style scoped>
.motion-safe-anim {
  backface-visibility: hidden;
}

@media (prefers-reduced-motion: reduce) {
  .decor-layer {
    display: none;
  }
}
</style>
