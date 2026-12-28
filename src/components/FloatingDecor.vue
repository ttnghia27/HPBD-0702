<script setup lang="ts">
import { Heart, Sparkles, Star } from '@lucide/vue'
import { computed } from 'vue'

interface DecorParticle {
  id: number
  kind: 'heart' | 'petal' | 'sparkle' | 'star'
  left: string
  size: number
  duration: number
  delay: number
  sway: string
  opacity: number
  colorClass: string
  desktopOnly?: boolean
}

interface TwinkleDot {
  id: number
  left: string
  top: string
  size: number
  duration: number
  delay: number
  color: string
  desktopOnly?: boolean
}

const props = withDefaults(
  defineProps<{
    density?: 'light' | 'rich'
  }>(),
  {
    density: 'rich',
  },
)

/** Giữ số lượng hạt vừa phải để hạn chế tạo quá nhiều layer GPU */
const particles = computed<DecorParticle[]>(() => {
  const base: DecorParticle[] = [
    { id: 1, kind: 'petal', left: '8%', size: 15, duration: 18, delay: -2, sway: '26px', opacity: 0.52, colorClass: 'bg-blush-200' },
    { id: 2, kind: 'heart', left: '22%', size: 14, duration: 20, delay: -8, sway: '-22px', opacity: 0.42, colorClass: 'text-blush-300 fill-blush-200/70' },
    { id: 3, kind: 'petal', left: '68%', size: 16, duration: 19, delay: -5, sway: '-24px', opacity: 0.5, colorClass: 'bg-cream-200' },
    { id: 4, kind: 'sparkle', left: '86%', size: 13, duration: 21, delay: -12, sway: '-18px', opacity: 0.5, colorClass: 'text-cream-400' },
  ]

  if (props.density === 'light') {
    return base
  }

  return [
    ...base,
    { id: 5, kind: 'star', left: '38%', size: 12, duration: 22, delay: -9, sway: '18px', opacity: 0.48, colorClass: 'text-cream-400 fill-cream-300/80', desktopOnly: true },
    { id: 6, kind: 'heart', left: '54%', size: 14, duration: 24, delay: -14, sway: '24px', opacity: 0.36, colorClass: 'text-blush-400 fill-blush-200/60', desktopOnly: true },
    { id: 7, kind: 'petal', left: '92%', size: 13, duration: 23, delay: -4, sway: '-22px', opacity: 0.46, colorClass: 'bg-blush-100', desktopOnly: true },
  ]
})

const twinkles: TwinkleDot[] = [
  { id: 1, left: '10%', top: '18%', size: 6, duration: 3.6, delay: 0, color: '#FDE4A6' },
  { id: 2, left: '80%', top: '16%', size: 6, duration: 4.2, delay: -1.8, color: '#FDE4A6' },
  { id: 3, left: '24%', top: '78%', size: 5, duration: 3.8, delay: -1.1, color: '#F9B5C4', desktopOnly: true },
  { id: 4, left: '74%', top: '74%', size: 6, duration: 4.0, delay: -0.6, color: '#FFFFFF', desktopOnly: true },
]
</script>

<template>
  <div
    class="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none [contain:strict] motion-reduce:hidden"
    aria-hidden="true"
  >
    <!-- Quầng sáng mờ ấm áp phía sau (radial gradient nhẹ, không blur-3xl) -->
    <div
      class="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(255,214,224,0.5)_0%,transparent_70%)] sm:h-[26rem] sm:w-[26rem]"
    />
    <div
      class="absolute top-1/4 -right-28 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(255,246,204,0.6)_0%,transparent_70%)] sm:h-[24rem] sm:w-[24rem]"
    />

    <!-- Hạt sáng nhỏ lấp lánh -->
    <span
      v-for="dot in twinkles"
      :key="`twinkle-${dot.id}`"
      class="motion-safe-anim absolute rounded-full"
      :class="dot.desktopOnly ? 'hidden sm:block' : ''"
      :style="{
        left: dot.left,
        top: dot.top,
        width: `${dot.size}px`,
        height: `${dot.size}px`,
        backgroundColor: dot.color,
        animation: `twinkle-star ${dot.duration}s ease-in-out ${dot.delay}s infinite`,
      }"
    />

    <!-- Cánh hoa, trái tim và ngôi sao bay chậm -->
    <span
      v-for="p in particles"
      :key="p.id"
      class="motion-safe-anim absolute bottom-0"
      :class="p.desktopOnly ? 'hidden sm:block' : ''"
      :style="{
        left: p.left,
        '--decor-sway': p.sway,
        '--decor-opacity': String(p.opacity),
        animation: `drift-up ${p.duration}s linear ${p.delay}s infinite`,
      }"
    >
      <span
        v-if="p.kind === 'petal'"
        class="block rounded-[70%_30%_70%_30%]"
        :class="p.colorClass"
        :style="{ width: `${p.size}px`, height: `${p.size * 0.72}px` }"
      />
      <Heart
        v-else-if="p.kind === 'heart'"
        :class="p.colorClass"
        :style="{ width: `${p.size}px`, height: `${p.size}px` }"
        :stroke-width="1.6"
      />
      <Sparkles
        v-else-if="p.kind === 'sparkle'"
        :class="p.colorClass"
        :style="{ width: `${p.size}px`, height: `${p.size}px` }"
        :stroke-width="1.6"
      />
      <Star
        v-else
        :class="p.colorClass"
        :style="{ width: `${p.size}px`, height: `${p.size}px` }"
        :stroke-width="1.5"
      />
    </span>
  </div>
</template>
