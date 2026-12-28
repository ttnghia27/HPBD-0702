<script setup lang="ts">
import type { WishParagraph } from "@/config/birthday";
import { Heart, Pause, Play, RotateCcw, Sparkles } from "@lucide/vue";
import { onBeforeUnmount, onMounted, ref, shallowRef } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

defineProps<{
  header: string;
  paragraphs: readonly WishParagraph[];
}>();

const SCROLL_SPEED = 24;

const scrollRef = shallowRef<HTMLElement | null>(null);
const isPaused = ref(false);
const isHovering = ref(false);

let isTouching = false;
let isPageVisible = true;
let rafId = 0;
let lastTime = 0;
let lastFrameTime = 0;
let scrollPos = 0;
let lastInt = -1;
let resumeTimer: number | undefined;
let resizeObserver: ResizeObserver | null = null;
let cachedMaxScroll = 0;

function stop() {
  window.cancelAnimationFrame(rafId);
  rafId = 0;
  lastTime = 0;
  lastFrameTime = 0;
}

function tick(now: number) {
  const el = scrollRef.value;
  if (
    !el ||
    !isPageVisible ||
    isPaused.value ||
    isHovering.value ||
    isTouching
  ) {
    stop();
    return;
  }

  if (lastFrameTime && now - lastFrameTime < 50) {
    rafId = window.requestAnimationFrame(tick);
    return;
  }
  lastFrameTime = now;

  if (lastTime) {
    const dt = Math.min((now - lastTime) / 1000, 0.08);
    if (cachedMaxScroll > 4) {
      scrollPos += SCROLL_SPEED * dt;
      if (scrollPos >= cachedMaxScroll) scrollPos = 0;

      const next = Math.floor(scrollPos);
      if (next !== lastInt) {
        lastInt = next;
        el.scrollTop = next;
      }
    }
  }

  lastTime = now;
  rafId = window.requestAnimationFrame(tick);
}

function start() {
  const el = scrollRef.value;
  if (
    rafId ||
    !el ||
    !isPageVisible ||
    isPaused.value ||
    isHovering.value ||
    isTouching
  )
    return;
  scrollPos = el.scrollTop;
  lastInt = Math.floor(scrollPos);
  lastTime = 0;
  lastFrameTime = 0;
  rafId = window.requestAnimationFrame(tick);
}

function handleInteract() {
  isTouching = true;
  stop();
  window.clearTimeout(resumeTimer);
  resumeTimer = window.setTimeout(() => {
    isTouching = false;
    start();
  }, 1800);
}

function togglePause() {
  isPaused.value = !isPaused.value;
  if (isPaused.value) stop();
  else start();
}

function restart() {
  if (!scrollRef.value) return;
  window.clearTimeout(resumeTimer);
  isPaused.value = false;
  isTouching = false;
  scrollPos = 0;
  lastInt = 0;
  scrollRef.value.scrollTop = 0;
  start();
}

function updateCachedMaxScroll() {
  const el = scrollRef.value;
  if (!el) return;
  cachedMaxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
}

function handleVisibilityChange() {
  isPageVisible = document.visibilityState === "visible";
  if (isPageVisible) start();
  else stop();
}

onMounted(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    isPaused.value = true;
  }
  updateCachedMaxScroll();
  resizeObserver =
    typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(updateCachedMaxScroll)
      : null;
  if (scrollRef.value) resizeObserver?.observe(scrollRef.value);
  isPageVisible = document.visibilityState === "visible";
  document.addEventListener("visibilitychange", handleVisibilityChange);
  start();
});

onBeforeUnmount(() => {
  stop();
  window.clearTimeout(resumeTimer);
  resizeObserver?.disconnect();
  resizeObserver = null;
  document.removeEventListener("visibilitychange", handleVisibilityChange);
});
</script>

<template>
  <section
    class="mx-auto w-full max-w-3xl"
    aria-label="Lời chúc mừng sinh nhật"
  >
    <Card
      class="bg-cream-50 relative gap-0 overflow-hidden rounded-[2rem] border border-white p-0 shadow-md"
    >
      <div
        class="border-blush-200 pointer-events-none absolute inset-2.5 rounded-[1.5rem] border sm:inset-3.5"
      />

      <div
        class="border-blush-200 flex flex-col items-center gap-2 border-b px-4 pt-6 pb-4 text-center sm:px-8 sm:pt-7"
      >
        <Badge
          variant="secondary"
          class="border-cream-300 bg-cream-50 text-cocoa-700 gap-1.5 rounded-full border px-3 py-0.5 text-xs font-medium"
        >
          <Sparkles class="text-cream-400 size-3" />
          Hôm Nay Là Ngày Của Em
        </Badge>
        <h2
          class="font-display text-cocoa-900 text-3xl leading-tight font-bold sm:text-4xl"
        >
          {{ header }}
        </h2>
        <p class="text-cocoa-700 text-xs leading-relaxed">
          Di chuột hoặc chạm vào khung để tạm dừng hoặc em cũng có thể tự cuộn
          để đọc theo ý thích
        </p>
      </div>

      <CardContent class="relative p-0">
        <div
          class="from-cream-50 pointer-events-none absolute inset-x-0 top-0 z-10 h-14 bg-gradient-to-b to-transparent sm:h-16"
        />
        <div
          class="from-cream-50 pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-gradient-to-t to-transparent sm:h-20"
        />

        <div
          ref="scrollRef"
          class="h-[340px] overflow-y-auto overscroll-contain px-5 sm:h-[400px] sm:px-12 md:px-16"
          tabindex="0"
          aria-live="off"
          @mouseenter="
            isHovering = true;
            stop();
          "
          @mouseleave="
            isHovering = false;
            start();
          "
          @wheel.passive="handleInteract"
          @touchstart.passive="handleInteract"
          @pointerdown="handleInteract"
        >
          <div
            class="mx-auto flex max-w-[54ch] flex-col items-center space-y-6 py-[195px] text-center sm:space-y-7 sm:py-[230px]"
          >
            <Heart class="fill-blush-200 text-primary size-5" />

            <template v-for="(item, index) in paragraphs" :key="index">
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
                class="font-serif text-cocoa-900 text-[1.2rem] leading-[1.88] font-medium sm:text-[1.35rem] sm:leading-[1.92]"
              >
                {{ item.text }}
              </p>
            </template>

            <div class="flex items-center gap-3 pt-4">
              <span class="bg-blush-300 h-px w-10" />
              <Heart class="fill-primary text-primary size-4" />
              <Sparkles class="text-cream-400 size-4" />
              <Heart class="fill-primary text-primary size-4" />
              <span class="bg-blush-300 h-px w-10" />
            </div>
          </div>
        </div>
      </CardContent>

      <div
        class="border-blush-200 flex flex-wrap items-center justify-center gap-2.5 border-t px-4 py-4 sm:gap-3"
      >
        <Button
          type="button"
          variant="outline"
          class="border-blush-300 text-cocoa-900 hover:bg-blush-50 active:bg-blush-100 min-h-11 touch-manipulation rounded-full bg-white px-5 active:scale-95"
          @click="togglePause"
        >
          <Play v-if="isPaused" class="text-primary size-4" />
          <Pause v-else class="text-primary size-4" />
          {{ isPaused ? "Tiếp tục cuộn" : "Tạm dừng" }}
        </Button>

        <Button
          type="button"
          variant="secondary"
          class="border-cream-300 bg-cream-100 text-cocoa-900 hover:bg-cream-200 active:bg-cream-200 min-h-11 touch-manipulation rounded-full border px-5 active:scale-95"
          @click="restart"
        >
          <RotateCcw class="text-cocoa-700 size-4" />
          Đọc lại từ đầu
        </Button>

        <span
          v-if="isHovering && !isPaused"
          class="text-cocoa-700 hidden items-center gap-1 text-xs italic sm:inline-flex"
        >
          Đang tạm dừng để em đọc kỹ
        </span>
      </div>
    </Card>
  </section>
</template>
