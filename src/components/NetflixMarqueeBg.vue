<script setup lang="ts">
import type { BackgroundPhoto } from '@/config/birthday'
import { computed } from 'vue'

const props = defineProps<{
  /** Mảng 15 tấm ảnh nền được truyền từ cấu hình */
  photos: readonly BackgroundPhoto[]
}>()

/**
 * Chia 15 ảnh thành 3 hàng ngang (5 ảnh/hàng).
 * Mỗi hàng nhân đôi mảng để hiệu ứng CSS infinite marquee
 * chạy mượt vô tận 60fps bằng GPU (translate3d).
 */
const rows = computed(() => {
  const chunkSize = Math.ceil(props.photos.length / 3)
  const r1 = props.photos.slice(0, chunkSize)
  const r2 = props.photos.slice(chunkSize, chunkSize * 2)
  const r3 = props.photos.slice(chunkSize * 2)

  return [
    { id: 'row-1', items: [...r1, ...r1, ...r1], direction: 'left' as const, duration: '46s' },
    { id: 'row-2', items: [...r2, ...r2, ...r2], direction: 'right' as const, duration: '52s' },
    { id: 'row-3', items: [...r3, ...r3, ...r3], direction: 'left' as const, duration: '58s' },
  ]
})
</script>

<template>
  <div
    class="marquee-scene pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    aria-hidden="true"
  >
    <!-- 3 hàng poster ảnh nghiêng nhẹ kiểu tường duyệt phim Netflix -->
    <div
      class="absolute inset-y-0 -inset-x-[18%] flex -rotate-3 flex-col justify-center gap-2 sm:gap-5"
    >
      <div
        v-for="row in rows"
        :key="row.id"
        class="marquee-track motion-safe-anim flex w-max"
        :style="{
          animation: `${row.direction === 'left' ? 'marquee-left' : 'marquee-right'} ${row.duration} linear infinite`,
        }"
      >
        <div
          v-for="(photo, index) in row.items"
          :key="`${row.id}-${photo.id}-${index}`"
          class="shrink-0"
        >
          <div
            class="border-white/60 relative h-[170px] w-[128px] overflow-hidden border-y border-r bg-blush-100/70 first:border-l sm:h-48 sm:w-36 md:h-56 md:w-44 lg:h-64 lg:w-48"
          >
            <img
              :src="photo.src"
              :alt="photo.alt"
              width="315"
              height="420"
              loading="eager"
              decoding="async"
              draggable="false"
              class="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Lớp phủ gradient hồng nhạt - vàng kem (bỏ full-screen blur để chạy mượt 60fps) -->
    <div
      class="absolute inset-0 bg-[radial-gradient(ellipse_62%_58%_at_50%_50%,rgba(255,249,230,0.86)_0%,rgba(255,229,236,0.72)_55%,rgba(249,181,196,0.56)_100%)]"
    />
  </div>
</template>

<style scoped>
.marquee-scene {
  contain: layout paint;
  isolation: isolate;
}

.marquee-track {
  backface-visibility: hidden;
  transform: translateZ(0);
  will-change: transform;
}

@media (prefers-reduced-motion: reduce) {
  .marquee-track {
    animation-play-state: paused !important;
  }
}
</style>
