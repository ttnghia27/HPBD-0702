<script setup lang="ts">
import type { BackgroundPhoto } from '@/config/birthday'
import { computed } from 'vue'
import { useAppPreferences } from '@/composables/useAppPreferences'

const props = defineProps<{
  photos: readonly BackgroundPhoto[]
}>()

const { canAnimate, isBatterySaver, isCandlelight } = useAppPreferences()

const shouldScroll = computed(() => canAnimate.value && !isBatterySaver.value)

const rows = computed(() => {
  const size = Math.ceil(props.photos.length / 3)
  return [
    props.photos.slice(0, size),
    props.photos.slice(size, size * 2),
    props.photos.slice(size * 2),
  ].map((items, i) => ({
    id: i,
    items: [...items, ...items],
    reverse: i === 1,
    duration: `${46 + i * 6}s`,
  }))
})
</script>

<template>
  <div
    class="pointer-events-none fixed inset-0 z-0 flex flex-col justify-center gap-2 overflow-hidden select-none sm:gap-5"
    :class="isCandlelight ? 'opacity-22' : 'opacity-35'"
    aria-hidden="true"
  >
    <div
      v-for="row in rows"
      :key="row.id"
      class="marquee-track flex w-max"
      :style="{
        animationDuration: row.duration,
        animationDirection: row.reverse ? 'reverse' : 'normal',
        animationPlayState: shouldScroll ? 'running' : 'paused',
      }"
    >
      <img
        v-for="(photo, index) in row.items"
        :key="`${row.id}-${photo.id}-${index}`"
        :src="photo.src"
        :alt="photo.alt"
        width="192"
        height="256"
        :loading="index < 4 ? 'eager' : 'lazy'"
        decoding="async"
        draggable="false"
        class="border-border/80 aspect-[3/4] h-[170px] w-[128px] shrink-0 border-y border-r object-cover first:border-l sm:h-48 sm:w-36 md:h-56 md:w-44 lg:h-64 lg:w-48"
      />
    </div>
  </div>
</template>

<style scoped>
.marquee-track {
  animation: marquee linear infinite;
  contain: layout paint;
  backface-visibility: hidden;
}

@keyframes marquee {
  from {
    transform: translate3d(0, 0, 0);
  }
  to {
    transform: translate3d(-50%, 0, 0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .marquee-track {
    animation-play-state: paused !important;
  }
}
</style>
