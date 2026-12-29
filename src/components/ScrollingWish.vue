<script setup lang="ts">
import type { WishParagraph } from '@/config/birthday'
import {
  Copy,
  FastForward,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
} from '@lucide/vue'
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { toast } from 'vue-sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useAppPreferences } from '@/composables/useAppPreferences'
import { useScrollReveal } from '@/composables/useScrollReveal'
import { BIRTHDAY_CONFIG } from '@/config/birthday'

const props = defineProps<{
  header: string
  paragraphs: readonly WishParagraph[]
}>()

const emit = defineEmits<{
  (event: 'finished-reading'): void
}>()

const { canAnimate } = useAppPreferences()

const sectionRef = shallowRef<HTMLElement | null>(null)
const scrollRef = shallowRef<HTMLElement | null>(null)
const { isVisible } = useScrollReveal(sectionRef)

const BASE_SPEED = 24
const FAST_SPEED = 54

const isPaused = ref(false)
const isFast = ref(false)
const isHovering = ref(false)

let isTouching = false
let isInViewport = false
let hasEmittedFinish = false
let rafId = 0
let lastTime = 0
let lastFrameTime = 0
let scrollPos = 0
let lastInt = -1
let resumeTimer: number | undefined
let resizeObserver: ResizeObserver | null = null
let visibilityObserver: IntersectionObserver | null = null
let cachedMaxScroll = 0

function checkFinish(position: number) {
  if (hasEmittedFinish || cachedMaxScroll <= 4) return
  if (position >= cachedMaxScroll * 0.92) {
    hasEmittedFinish = true
    emit('finished-reading')
  }
}

function stop() {
  if (rafId) {
    window.cancelAnimationFrame(rafId)
    rafId = 0
  }
  lastTime = 0
  lastFrameTime = 0
}

function tick(now: number) {
  const el = scrollRef.value
  if (
    !el ||
    !canAnimate.value ||
    !isInViewport ||
    isPaused.value ||
    isHovering.value ||
    isTouching
  ) {
    stop()
    return
  }

  const frameGap = isFast.value ? 30 : 48
  if (lastFrameTime && now - lastFrameTime < frameGap) {
    rafId = window.requestAnimationFrame(tick)
    return
  }
  lastFrameTime = now

  if (lastTime) {
    const dt = Math.min((now - lastTime) / 1000, 0.08)
    if (cachedMaxScroll > 4) {
      const speed = isFast.value ? FAST_SPEED : BASE_SPEED
      scrollPos += speed * dt
      checkFinish(scrollPos)
      if (scrollPos >= cachedMaxScroll) scrollPos = 0

      const next = Math.floor(scrollPos)
      if (next !== lastInt) {
        lastInt = next
        el.scrollTop = next
      }
    }
  }

  lastTime = now
  rafId = window.requestAnimationFrame(tick)
}

function start() {
  const el = scrollRef.value
  if (
    rafId ||
    !el ||
    !canAnimate.value ||
    !isInViewport ||
    isPaused.value ||
    isHovering.value ||
    isTouching
  ) {
    return
  }
  scrollPos = el.scrollTop
  lastInt = Math.floor(scrollPos)
  lastTime = 0
  lastFrameTime = 0
  rafId = window.requestAnimationFrame(tick)
}

function handleInteract() {
  isTouching = true
  stop()
  if (scrollRef.value) checkFinish(scrollRef.value.scrollTop)
  window.clearTimeout(resumeTimer)
  resumeTimer = window.setTimeout(() => {
    isTouching = false
    start()
  }, 1800)
}

function handleScroll() {
  if (scrollRef.value) checkFinish(scrollRef.value.scrollTop)
}

function togglePause() {
  isPaused.value = !isPaused.value
  if (isPaused.value) stop()
  else start()
}

function toggleSpeed() {
  isFast.value = !isFast.value
  if (isPaused.value) {
    isPaused.value = false
  }
  start()
}

function restart() {
  if (!scrollRef.value) return
  window.clearTimeout(resumeTimer)
  isPaused.value = false
  isTouching = false
  scrollPos = 0
  lastInt = 0
  scrollRef.value.scrollTop = 0
  start()
}

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // fallback phía dưới
  }
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    textarea.remove()
    return ok
  } catch {
    return false
  }
}

async function handleCopyWish() {
  const fullText = [props.header, '', ...props.paragraphs.map((p) => p.text)].join('\n\n')
  const ok = await copyTextSafe(fullText)
  if (ok) {
    toast.success('Đã sao chép lời chúc ♡', {
      description: 'Em có thể lưu lại làm kỷ niệm bất cứ lúc nào nha!',
      duration: 2400,
    })
  } else {
    toast.error('Chưa sao chép được, em thử chọn tay nhé.')
  }
}

async function handleSharePage() {
  const shareUrl = window.location.href
  if (navigator.share) {
    try {
      await navigator.share({
        title: BIRTHDAY_CONFIG.share.title,
        text: BIRTHDAY_CONFIG.share.text,
        url: shareUrl,
      })
      return
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return
    }
  }
  const ok = await copyTextSafe(shareUrl)
  if (ok) {
    toast.success('Đã sao chép đường dẫn trang ♡', {
      description: 'Gửi link này cho người đặc biệt nha!',
      duration: 2400,
    })
  }
}

function updateCachedMaxScroll() {
  const el = scrollRef.value
  if (!el) return
  cachedMaxScroll = Math.max(0, el.scrollHeight - el.clientHeight)
}

watch(canAnimate, (active) => {
  if (active) start()
  else stop()
})

onMounted(() => {
  if (!canAnimate.value) {
    isPaused.value = true
  }
  updateCachedMaxScroll()
  if (scrollRef.value && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(updateCachedMaxScroll)
    resizeObserver.observe(scrollRef.value)
  }

  if (sectionRef.value && typeof IntersectionObserver !== 'undefined') {
    visibilityObserver = new IntersectionObserver(
      (entries) => {
        isInViewport = entries.some((entry) => entry.isIntersecting)
        if (isInViewport) start()
        else stop()
      },
      { threshold: 0.05 },
    )
    visibilityObserver.observe(sectionRef.value)
  } else {
    isInViewport = true
    start()
  }
})

onBeforeUnmount(() => {
  stop()
  window.clearTimeout(resumeTimer)
  resizeObserver?.disconnect()
  resizeObserver = null
  visibilityObserver?.disconnect()
  visibilityObserver = null
})
</script>

<template>
  <section
    ref="sectionRef"
    class="content-auto reveal-section mx-auto w-full max-w-3xl"
    :class="{ 'is-visible': isVisible }"
    aria-label="Lời chúc mừng sinh nhật"
  >
    <Card
      class="bg-cream-50 border-border relative gap-0 overflow-hidden rounded-[2rem] border p-0 shadow-md"
    >
      <div
        class="border-blush-200 pointer-events-none absolute inset-2.5 rounded-[1.5rem] border sm:inset-3.5"
      />

      <div
        class="border-blush-200 flex flex-col items-center gap-2 border-b px-4 pt-6 pb-4 text-center sm:px-8 sm:pt-7"
      >
        <Badge
          variant="secondary"
          class="border-cream-300 bg-cream-100 text-cocoa-700 gap-1.5 rounded-full border px-3 py-0.5 text-xs font-medium"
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
          Di chuột hoặc chạm vào khung để tạm dừng, hoặc tự cuộn để đọc theo ý thích nha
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
          @scroll.passive="handleScroll"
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
        class="border-blush-200 flex flex-wrap items-center justify-center gap-2 border-t px-3 py-4 sm:gap-2.5 sm:px-5"
      >
        <Button
          type="button"
          variant="outline"
          class="border-blush-300 bg-surface-elevated text-cocoa-900 hover:bg-blush-50 active:bg-blush-100 min-h-11 touch-manipulation rounded-full px-4 text-xs sm:px-5 sm:text-sm active:scale-95"
          @click="togglePause"
        >
          <Play v-if="isPaused" class="text-primary size-4" />
          <Pause v-else class="text-primary size-4" />
          {{ isPaused ? 'Tiếp tục' : 'Tạm dừng' }}
        </Button>

        <Button
          type="button"
          variant="outline"
          :aria-pressed="isFast"
          class="border-blush-300 text-cocoa-900 hover:bg-blush-50 active:bg-blush-100 min-h-11 touch-manipulation rounded-full px-4 text-xs sm:px-4 sm:text-sm active:scale-95"
          :class="isFast ? 'bg-blush-100' : 'bg-surface-elevated'"
          @click="toggleSpeed"
        >
          <FastForward class="text-primary size-4" />
          {{ isFast ? 'Nhanh (2×)' : 'Cuộn nhanh' }}
        </Button>

        <Button
          type="button"
          variant="secondary"
          class="border-cream-300 bg-cream-100 text-cocoa-900 hover:bg-cream-200 active:bg-cream-200 min-h-11 touch-manipulation rounded-full border px-4 text-xs sm:px-4 sm:text-sm active:scale-95"
          @click="restart"
        >
          <RotateCcw class="text-cocoa-700 size-4" />
          Đọc lại
        </Button>

        <Button
          type="button"
          variant="ghost"
          aria-label="Sao chép lời chúc"
          class="text-cocoa-700 hover:bg-blush-100 hover:text-cocoa-900 min-h-11 touch-manipulation rounded-full px-3.5 text-xs sm:text-sm active:scale-95"
          @click="handleCopyWish"
        >
          <Copy class="size-4" />
          Sao chép
        </Button>

        <Button
          type="button"
          variant="ghost"
          aria-label="Chia sẻ trang"
          class="text-cocoa-700 hover:bg-blush-100 hover:text-cocoa-900 min-h-11 touch-manipulation rounded-full px-3.5 text-xs sm:text-sm active:scale-95"
          @click="handleSharePage"
        >
          <Share2 class="size-4" />
          Chia sẻ
        </Button>
      </div>
    </Card>
  </section>
</template>
