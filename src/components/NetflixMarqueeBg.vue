<script setup lang="ts">
import type { BackgroundPhoto } from "@/config/birthday";
import { computed, onBeforeUnmount, onMounted, ref } from "vue";

const props = defineProps<{
  /** Mảng 15 tấm ảnh nền được truyền từ cấu hình */
  photos: readonly BackgroundPhoto[];
}>();

const cycles = ref(2);
const isVisible = ref(true);

let desktopQuery: MediaQueryList | null = null;

function handleMediaChange(event: MediaQueryListEvent | MediaQueryList) {
  cycles.value = event.matches ? 3 : 2;
}

function handleVisibilityChange() {
  isVisible.value = document.visibilityState === "visible";
}

onMounted(() => {
  desktopQuery = window.matchMedia("(min-width: 1024px)");
  handleMediaChange(desktopQuery);
  handleVisibilityChange();

  desktopQuery.addEventListener("change", handleMediaChange);
  document.addEventListener("visibilitychange", handleVisibilityChange);
});

onBeforeUnmount(() => {
  desktopQuery?.removeEventListener("change", handleMediaChange);
  document.removeEventListener("visibilitychange", handleVisibilityChange);
});

/**
 * Chia 15 ảnh thành 3 hàng ngang (5 ảnh/hàng).
 * Mỗi hàng lặp theo cycles để CSS infinite marquee chạy mượt bằng GPU.
 */
const rows = computed(() => {
  const chunkSize = Math.ceil(props.photos.length / 3);
  const r1 = props.photos.slice(0, chunkSize);
  const r2 = props.photos.slice(chunkSize, chunkSize * 2);
  const r3 = props.photos.slice(chunkSize * 2);

  const repeat = (items: readonly BackgroundPhoto[]) =>
    Array.from({ length: cycles.value }, () => items).flat();

  return [
    {
      id: "row-1",
      items: repeat(r1),
      direction: "left" as const,
      duration: "46s",
      cycles: cycles.value,
    },
    {
      id: "row-2",
      items: repeat(r2),
      direction: "right" as const,
      duration: "52s",
      cycles: cycles.value,
    },
    {
      id: "row-3",
      items: repeat(r3),
      direction: "left" as const,
      duration: "58s",
      cycles: cycles.value,
    },
  ];
});
</script>

<template>
  <div
    class="marquee-scene pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    aria-hidden="true"
  >
    <!-- 3 hàng poster ảnh nghiêng nhẹ kiểu tường duyệt phim -->
    <div
      class="absolute inset-y-0 -inset-x-[18%] flex -rotate-3 flex-col justify-center gap-2 sm:gap-5"
    >
      <div
        v-for="row in rows"
        :key="row.id"
        class="marquee-track motion-safe-anim flex w-max"
        :style="{
          animation: `${row.direction === 'left' ? 'marquee-left' : 'marquee-right'}-${row.cycles} ${row.duration} linear infinite`,
          animationPlayState: isVisible ? 'running' : 'paused',
        }"
      >
        <!-- Gộp 2 div lồng nhau thành 1 để giảm 50% số DOM node -->
        <div
          v-for="(photo, index) in row.items"
          :key="`${row.id}-${photo.id}-${index}`"
          class="border-white/60 bg-blush-100/70 relative h-[170px] w-[128px] shrink-0 overflow-hidden border-y border-r first:border-l sm:h-48 sm:w-36 md:h-56 md:w-44 lg:h-64 lg:w-48"
        >
          <img
            :src="photo.src"
            :alt="photo.alt"
            width="192"
            height="256"
            loading="eager"
            decoding="async"
            fetchpriority="low"
            draggable="false"
            class="h-full w-full object-cover"
          />
        </div>
      </div>
    </div>

    <!-- Lớp phủ gradient hồng nhạt - vàng kem -->
    <div
      class="absolute inset-0 bg-[radial-gradient(ellipse_62%_58%_at_50%_50%,rgba(255,249,230,0.86)_0%,rgba(255,229,236,0.72)_55%,rgba(249,181,196,0.56)_100%)]"
    />
  </div>
</template>

<style scoped>
.marquee-scene {
  contain: strict;
  isolation: isolate;
}

.marquee-track {
  backface-visibility: hidden;
  contain: layout style paint;
}

@media (prefers-reduced-motion: reduce) {
  .marquee-track {
    animation-play-state: paused !important;
  }
}
</style>
