<script setup lang="ts">
import type { WishParagraph } from "@/config/birthday";
import { Heart, Pause, Play, RotateCcw, Sparkles } from "@lucide/vue";
import { onBeforeUnmount, onMounted, ref, shallowRef } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const props = defineProps<{
  header: string;
  paragraphs: readonly WishParagraph[];
}>();

const sectionRef = shallowRef<HTMLElement | null>(null);
const scrollContainerRef = shallowRef<HTMLElement | null>(null);

const isPausedByUser = ref(false);
const isHovering = ref(false);

// Biến thuần (không cần ref) vì không render lên template
let isTouchInteracting = false;
let isInViewport = true;
let isTabVisible = true;

let rafId: number | null = null;
let lastTimestamp = 0;
let lastFrameTimestamp = 0;
let resumeTimer: number | null = null;
let motionQuery: MediaQueryList | null = null;
let resizeObserver: ResizeObserver | null = null;
let intersectionObserver: IntersectionObserver | null = null;

// Cache maxScroll & vị trí thực để tránh đọc layout mỗi frame
let cachedMaxScroll = 0;
let virtualScrollTop = 0;
let lastAppliedTop = -1;

/** Tốc độ cuộn chữ (pixel mỗi giây) */
const SCROLL_SPEED_PX_PER_SEC = 28;

function updateMaxScroll() {
  const el = scrollContainerRef.value;
  if (!el) return;
  cachedMaxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
}

function syncVirtualPosition() {
  const el = scrollContainerRef.value;
  if (!el) return;
  virtualScrollTop = el.scrollTop;
  lastAppliedTop = Math.floor(virtualScrollTop);
}

function shouldRunAutoScroll() {
  return (
    !isPausedByUser.value &&
    !isHovering.value &&
    !isTouchInteracting &&
    isInViewport &&
    isTabVisible &&
    cachedMaxScroll > 4
  );
}

function stopLoop() {
  if (rafId !== null) {
    window.cancelAnimationFrame(rafId);
    rafId = null;
  }
  lastTimestamp = 0;
  lastFrameTimestamp = 0;
}

function startLoop() {
  if (rafId !== null || !shouldRunAutoScroll()) return;
  syncVirtualPosition();
  lastTimestamp = 0;
  rafId = window.requestAnimationFrame(tick);
}

function syncLoop() {
  if (shouldRunAutoScroll()) {
    startLoop();
  } else {
    stopLoop();
  }
}

function tick(timestamp: number) {
  rafId = null;
  const el = scrollContainerRef.value;
  if (!el || !shouldRunAutoScroll()) {
    lastTimestamp = 0;
    lastFrameTimestamp = 0;
    return;
  }

  if (lastFrameTimestamp && timestamp - lastFrameTimestamp < 30) {
    rafId = window.requestAnimationFrame(tick);
    return;
  }

  if (!lastTimestamp) lastTimestamp = timestamp;
  const deltaSec = Math.min((timestamp - lastTimestamp) / 1000, 0.08);
  lastTimestamp = timestamp;
  lastFrameTimestamp = timestamp;

  virtualScrollTop += SCROLL_SPEED_PX_PER_SEC * deltaSec;
  if (virtualScrollTop >= cachedMaxScroll) {
    virtualScrollTop = 0;
  }

  const nextInt = Math.floor(virtualScrollTop);
  if (nextInt !== lastAppliedTop) {
    lastAppliedTop = nextInt;
    el.scrollTop = nextInt;
  }

  rafId = window.requestAnimationFrame(tick);
}

function handleMotionChange(event: MediaQueryListEvent) {
  if (event.matches) {
    isPausedByUser.value = true;
    stopLoop();
  }
}

function handleVisibilityChange() {
  isTabVisible = document.visibilityState === "visible";
  syncLoop();
}

function scheduleTouchResume() {
  if (resumeTimer !== null) {
    window.clearTimeout(resumeTimer);
  }
  resumeTimer = window.setTimeout(() => {
    resumeTimer = null;
    isTouchInteracting = false;
    syncLoop();
  }, 1800);
}

// Không đọc scrollTop trong mỗi sự kiện wheel/touchmove để tránh forced reflow
function handleUserScrollInteraction() {
  if (!isTouchInteracting) {
    isTouchInteracting = true;
    stopLoop();
  }
  scheduleTouchResume();
}

function handleMouseEnter() {
  isHovering.value = true;
  stopLoop();
}

function handleMouseLeave() {
  isHovering.value = false;
  syncLoop();
}

function togglePause() {
  isPausedByUser.value = !isPausedByUser.value;
  syncLoop();
}

function restartScroll() {
  if (!scrollContainerRef.value) return;
  virtualScrollTop = 0;
  lastAppliedTop = 0;
  scrollContainerRef.value.scrollTop = 0;
  isPausedByUser.value = false;
  isTouchInteracting = false;
  syncLoop();
}

onMounted(() => {
  updateMaxScroll();

  if (scrollContainerRef.value && typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(() => {
      updateMaxScroll();
      syncLoop();
    });
    resizeObserver.observe(scrollContainerRef.value);
  }

  // Dừng rAF khi khung thư cuộn ra ngoài màn hình
  if (sectionRef.value && typeof IntersectionObserver !== "undefined") {
    intersectionObserver = new IntersectionObserver(
      (entries) => {
        isInViewport = entries[0]?.isIntersecting ?? true;
        syncLoop();
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(sectionRef.value);
  }

  motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (motionQuery.matches) {
    isPausedByUser.value = true;
  }
  motionQuery.addEventListener("change", handleMotionChange);
  document.addEventListener("visibilitychange", handleVisibilityChange);

  syncLoop();
});

onBeforeUnmount(() => {
  stopLoop();
  if (resumeTimer !== null) {
    window.clearTimeout(resumeTimer);
    resumeTimer = null;
  }
  resizeObserver?.disconnect();
  resizeObserver = null;
  intersectionObserver?.disconnect();
  intersectionObserver = null;
  motionQuery?.removeEventListener("change", handleMotionChange);
  motionQuery = null;
  document.removeEventListener("visibilitychange", handleVisibilityChange);
});
</script>

<template>
  <section
    ref="sectionRef"
    class="mx-auto w-full max-w-3xl"
    aria-label="Lời chúc mừng sinh nhật"
  >
    <!-- Bỏ glass-card (backdrop-blur) + thêm contain để cuộn chữ mượt -->
    <Card
      class="bg-cream-50/96 border-white/90 relative gap-0 overflow-hidden rounded-[2rem] border p-0 shadow-md [contain:layout_style]"
    >
      <!-- Viền chỉ mảnh trang nhã phía trong -->
      <div
        class="border-blush-300/45 pointer-events-none absolute inset-2.5 rounded-[1.5rem] border sm:inset-3.5"
      />

      <!-- Header của khung thư -->
      <div
        v-memo="[props.header]"
        class="border-blush-200/60 relative z-10 flex flex-col items-center gap-2 border-b px-4 pt-6 pb-4 text-center sm:px-8 sm:pt-7"
      >
        <Badge
          variant="secondary"
          class="border-cream-300/75 bg-cream-50/95 text-cocoa-700 gap-1.5 rounded-full border px-3 py-0.5 text-xs font-medium"
        >
          <Sparkles class="text-cream-400 size-3" />
          Đôi Lời Gửi Tới Em
        </Badge>
        <h2
          class="font-display text-cocoa-900 text-3xl leading-tight font-bold sm:text-4xl"
        >
          {{ props.header }}
        </h2>
        <p class="text-cocoa-700/80 text-xs leading-relaxed">
          Di chuột hoặc chạm vào khung để tạm dừng hoặc em cũng có thể tự cuộn
          để đọc theo ý thích
        </p>
      </div>

      <!-- Khung chạy chữ kiểu credit phim điện ảnh -->
      <CardContent class="relative p-0">
        <div
          class="from-cream-50/96 pointer-events-none absolute inset-x-0 top-0 z-10 h-14 bg-gradient-to-b via-white/45 to-transparent sm:h-16"
        />
        <div
          class="from-cream-50/96 pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-gradient-to-t via-white/45 to-transparent sm:h-20"
        />

        <!-- Vùng cuộn thực tế -->
        <div
          ref="scrollContainerRef"
          class="relative h-[340px] overflow-y-auto overscroll-contain px-5 [contain:strict] sm:h-[400px] sm:px-12 md:px-16"
          tabindex="0"
          aria-live="off"
          @mouseenter="handleMouseEnter"
          @mouseleave="handleMouseLeave"
          @wheel.passive="handleUserScrollInteraction"
          @touchstart.passive="handleUserScrollInteraction"
          @pointerdown="handleUserScrollInteraction"
        >
          <div
            v-memo="[props.paragraphs]"
            class="mx-auto flex max-w-[54ch] flex-col items-center space-y-6 py-[195px] text-center sm:space-y-7 sm:py-[230px]"
          >
            <Heart class="fill-blush-300/70 text-primary/70 size-5" />

            <template v-for="(item, index) in props.paragraphs" :key="index">
              <p
                v-if="item.heading"
                class="font-display text-cocoa-900 pt-2 text-[1.75rem] leading-snug font-bold tracking-wide sm:text-[2.1rem]"
              >
                {{ item.text }}
              </p>

              <p
                v-else-if="item.signature"
                class="font-display text-primary pt-3 whitespace-pre-line text-2xl leading-relaxed font-bold sm:text-3xl"
              >
                {{ item.text }}
              </p>

              <p
                v-else
                class="font-serif text-cocoa-900/95 text-[1.2rem] leading-[1.88] font-medium sm:text-[1.35rem] sm:leading-[1.92]"
              >
                {{ item.text }}
              </p>
            </template>

            <div class="flex items-center gap-3 pt-4">
              <span class="bg-blush-300/70 h-px w-10" />
              <Heart class="fill-primary/80 text-primary size-4" />
              <Sparkles class="text-cream-400 size-4" />
              <Heart class="fill-primary/80 text-primary size-4" />
              <span class="bg-blush-300/70 h-px w-10" />
            </div>
          </div>
        </div>
      </CardContent>

      <!-- Thanh nút điều khiển Tạm dừng / Tiếp tục & Đọc lại -->
      <div
        class="border-blush-200/60 relative z-10 flex flex-wrap items-center justify-center gap-2.5 border-t px-4 py-4 sm:gap-3"
      >
        <Button
          type="button"
          variant="outline"
          class="border-blush-300/80 bg-white/95 text-cocoa-900 hover:bg-blush-50 active:bg-blush-100 min-h-11 touch-manipulation rounded-full px-5 active:scale-95"
          @click="togglePause"
        >
          <Play v-if="isPausedByUser" class="text-primary size-4" />
          <Pause v-else class="text-primary size-4" />
          {{ isPausedByUser ? "Tiếp tục cuộn" : "Tạm dừng" }}
        </Button>

        <Button
          type="button"
          variant="secondary"
          class="border-cream-300/80 bg-cream-100/95 text-cocoa-900 hover:bg-cream-200/90 active:bg-cream-200 min-h-11 touch-manipulation rounded-full border px-5 active:scale-95"
          @click="restartScroll"
        >
          <RotateCcw class="text-cocoa-700 size-4" />
          Đọc lại từ đầu
        </Button>

        <span
          v-if="isHovering && !isPausedByUser"
          class="text-cocoa-700/80 hidden items-center gap-1 text-xs italic sm:inline-flex"
        >
          - Đang tạm dừng để em đọc kỹ
        </span>
      </div>
    </Card>
  </section>
</template>
