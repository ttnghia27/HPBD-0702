<script setup lang="ts">
import type { BackgroundPhoto } from '@/config/birthday'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useAppPreferences } from '@/composables/useAppPreferences'

const props = defineProps<{
  /** Mảng 3 dải ảnh ngang (mỗi phần tử = 1 hàng cuộn vô tận kiểu Netflix) */
  photos: readonly BackgroundPhoto[]
}>()

const { canAnimate } = useAppPreferences()

const isMobile = ref(
  typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches,
)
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

const MOBILE_DURATIONS = ['26s', '30s', '34s'] as const
const DESKTOP_DURATIONS = ['42s', '48s', '54s'] as const

const rows = computed(() => {
  const durations = isMobile.value ? MOBILE_DURATIONS : DESKTOP_DURATIONS
  return props.photos.map((photo, index) => ({
    id: photo.id,
    photo,
    reverse: index % 2 === 1,
    duration: durations[index % durations.length]!,
  }))
})
</script>

<template>
  <div
    class="pointer-events-none fixed inset-0 z-0 grid h-dvh w-full grid-rows-3 gap-2 overflow-hidden py-2 select-none [contain:strict] sm:gap-3 sm:py-3"
    aria-hidden="true"
  >
    <!-- 3 hàng dải ảnh ngang lấp đầy 100% chiều cao trên điện thoại, iPad và PC -->
    <div
      v-for="row in rows"
      :key="row.id"
      class="relative min-h-0 w-full overflow-hidden"
    >
      <div
        class="marquee-strip absolute inset-y-0 left-0 flex w-max"
        :class="[
          copyCount === 2 ? 'marquee-strip--half' : 'marquee-strip--third',
          canAnimate ? 'will-change-transform' : '',
        ]"
        :style="{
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
          draggable="false"
          class="block h-full w-auto max-w-none shrink-0"
        />
      </div>
    </div>

    <!-- Lớp phủ tĩnh nhẹ giúp ảnh nền sáng lên 1 xíu nhưng vẫn dịu mắt đúng tone tối ấm -->
    <div
      class="bg-background/56 pointer-events-none absolute inset-0 sm:bg-background/58"
    />
  </div>
</template>

<style scoped>
.marquee-strip {
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  contain: layout paint;
  backface-visibility: hidden;
}

.marquee-strip--half {
  animation-name: marquee-shift-50;
}

.marquee-strip--third {
  animation-name: marquee-shift-33;
}

@keyframes marquee-shift-50 {
  from {
    transform: translate3d(0, 0, 0);
  }
  to {
    transform: translate3d(-50%, 0, 0);
  }
}

@keyframes marquee-shift-33 {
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
