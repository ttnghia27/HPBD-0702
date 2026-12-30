<script setup lang="ts">
import type { BackgroundPhoto } from '@/config/birthday'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useAppPreferences } from '@/composables/useAppPreferences'

const props = defineProps<{
  /** Mảng 3 dải ảnh ngang (mỗi phần tử = 1 hàng cuộn vô tận kiểu Netflix) */
  photos: readonly BackgroundPhoto[]
}>()

const { canAnimate } = useAppPreferences()

const isMobile = ref(false)
let mediaQuery: MediaQueryList | null = null

function handleMediaChange(event: MediaQueryListEvent | MediaQueryList) {
  isMobile.value = event.matches
}

onMounted(() => {
  mediaQuery = window.matchMedia('(max-width: 639px)')
  handleMediaChange(mediaQuery)
  mediaQuery.addEventListener('change', handleMediaChange)
})

onBeforeUnmount(() => {
  mediaQuery?.removeEventListener('change', handleMediaChange)
  mediaQuery = null
})

const copyCount = computed(() => (isMobile.value ? 2 : 3))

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
    <!-- 3 hàng dải ảnh ngang cuộn ngược chiều vô tận (2 bản sao trên mobile, 3 bản sao trên desktop) -->
    <div
      v-for="row in rows"
      :key="row.id"
      class="marquee-strip flex w-max"
      :class="canAnimate ? 'will-change-transform' : ''"
      :style="{
        '--marquee-shift': copyCount === 2 ? '-50%' : '-33.333333%',
        animationDuration: row.duration,
        animationDirection: row.reverse ? 'reverse' : 'normal',
        animationPlayState: canAnimate ? 'running' : 'paused',
      }"
    >
      <img
        v-for="copy in copyCount"
        :key="`${row.id}-${copy}`"
        :src="row.photo.src"
        :alt="row.photo.alt"
        width="1418"
        height="380"
        loading="eager"
        decoding="async"
        fetchpriority="low"
        draggable="false"
        class="block h-[185px] w-auto max-w-none shrink-0 sm:h-[215px] md:h-[245px] lg:h-[275px]"
      />
    </div>

    <!-- Lớp phủ tĩnh bán trong suốt thay cho opacity trên container động (nhẹ GPU hơn nhiều) -->
    <div
      class="bg-background/78 pointer-events-none absolute inset-0"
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
    transform: translate3d(var(--marquee-shift, -33.333333%), 0, 0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .marquee-strip {
    animation-play-state: paused !important;
  }
}
</style>
