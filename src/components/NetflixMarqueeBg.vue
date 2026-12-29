<script setup lang="ts">
import type { BackgroundPhoto } from '@/config/birthday'
import { computed } from 'vue'
import { useAppPreferences } from '@/composables/useAppPreferences'

const props = defineProps<{
  /** Mảng 3 dải ảnh ngang (mỗi phần tử = 1 hàng cuộn vô tận kiểu Netflix) */
  photos: readonly BackgroundPhoto[]
}>()

const { canAnimate, isCandlelight } = useAppPreferences()

const shouldScroll = computed(() => canAnimate.value)

const ROW_DURATIONS = ['42s', '48s', '54s'] as const

const rows = computed(() =>
  props.photos.map((photo, index) => ({
    id: photo.id,
    photo,
    reverse: index % 2 === 1,
    duration: ROW_DURATIONS[index % ROW_DURATIONS.length]!,
  })),
)
</script>

<template>
  <div
    class="pointer-events-none fixed inset-0 z-0 flex flex-col justify-center gap-3 overflow-hidden select-none [contain:strict] sm:gap-5"
    aria-hidden="true"
  >
    <!-- 3 hàng dải ảnh ngang cuộn ngược chiều vô tận (chỉ 3 texture / 9 node img) -->
    <div
      v-for="row in rows"
      :key="row.id"
      class="marquee-strip flex w-max"
      :class="shouldScroll ? 'will-change-transform' : ''"
      :style="{
        animationDuration: row.duration,
        animationDirection: row.reverse ? 'reverse' : 'normal',
        animationPlayState: shouldScroll ? 'running' : 'paused',
      }"
    >
      <img
        v-for="copy in 3"
        :key="`${row.id}-${copy}`"
        :src="row.photo.src"
        :alt="row.photo.alt"
        loading="eager"
        decoding="async"
        draggable="false"
        class="block h-[185px] w-auto max-w-none shrink-0 sm:h-[215px] md:h-[245px] lg:h-[275px]"
      />
    </div>

    <!-- Lớp phủ tĩnh bán trong suốt thay cho opacity trên container động (nhẹ GPU hơn nhiều) -->
    <div
      class="pointer-events-none absolute inset-0"
      :class="isCandlelight ? 'bg-background/78' : 'bg-cream-100/62'"
    />
  </div>
</template>

<style scoped>
.marquee-strip {
  animation: marquee-strip linear infinite;
  contain: layout paint;
  backface-visibility: hidden;
}

@keyframes marquee-strip {
  from {
    transform: translate3d(0, 0, 0);
  }
  to {
    transform: translate3d(-33.333333%, 0, 0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .marquee-strip {
    animation-play-state: paused !important;
  }
}
</style>
