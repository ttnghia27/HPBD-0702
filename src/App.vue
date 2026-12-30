<script setup lang="ts">
import {
  Gift,
  Lock,
  Sparkles,
} from '@lucide/vue'
import { defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import EffectsCanvas from '@/components/EffectsCanvas.vue'
import FloatingDecor from '@/components/FloatingDecor.vue'
import FloatingMusicPlayer from '@/components/FloatingMusicPlayer.vue'
import NetflixMarqueeBg from '@/components/NetflixMarqueeBg.vue'
import PasswordGate from '@/components/PasswordGate.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { useAppPreferences } from '@/composables/useAppPreferences'
import { useCanvasFx } from '@/composables/useCanvasFx'
import { BIRTHDAY_CONFIG } from '@/config/birthday'

const UNLOCK_STORAGE_KEY = 'birthday-web:unlocked'

const loadEnvelopeReveal = () => import('@/components/EnvelopeReveal.vue')
const loadFeaturedMemories = () => import('@/components/FeaturedMemories.vue')
const loadScrollingWish = () => import('@/components/ScrollingWish.vue')
const loadBirthdayCountdown = () => import('@/components/BirthdayCountdown.vue')
const loadBirthdayCake = () => import('@/components/BirthdayCake.vue')
const loadBirthdayFooter = () => import('@/components/BirthdayFooter.vue')

const EnvelopeReveal = defineAsyncComponent(loadEnvelopeReveal)
const FeaturedMemories = defineAsyncComponent(loadFeaturedMemories)
const ScrollingWish = defineAsyncComponent(loadScrollingWish)
const BirthdayCountdown = defineAsyncComponent(loadBirthdayCountdown)
const BirthdayCake = defineAsyncComponent(loadBirthdayCake)
const BirthdayFooter = defineAsyncComponent(loadBirthdayFooter)

const {
  effectsEnabled,
  toggleEffects,
  initAppPreferences,
  cleanupAppPreferences,
} = useAppPreferences()

const canvasFx = useCanvasFx()

function readSessionUnlocked(): boolean {
  try {
    return window.sessionStorage.getItem(UNLOCK_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

function writeSessionUnlocked(value: boolean) {
  try {
    if (value) window.sessionStorage.setItem(UNLOCK_STORAGE_KEY, '1')
    else window.sessionStorage.removeItem(UNLOCK_STORAGE_KEY)
  } catch {
    // Bỏ qua nếu sessionStorage bị chặn
  }
}

const isUnlocked = ref(false)
const showEnvelope = ref(false)

const progressBarRef = shallowRef<HTMLElement | null>(null)
const musicPlayerRef = ref<InstanceType<typeof FloatingMusicPlayer> | null>(null)
let unlockAudioTimer: number | undefined
let scrollRafId = 0
let cachedMaxScroll = 1
let pageResizeObserver: ResizeObserver | null = null
let preloadIdleId: number | undefined
let preloadTimerId: number | undefined
let mainChunksPreloaded = false

function preloadMainChunks() {
  if (mainChunksPreloaded) return
  mainChunksPreloaded = true
  void Promise.all([
    loadFeaturedMemories(),
    loadScrollingWish(),
    loadBirthdayCountdown(),
    loadBirthdayCake(),
    loadBirthdayFooter(),
  ])
}

function scheduleMainChunksPreload() {
  if (mainChunksPreloaded || preloadIdleId !== undefined || preloadTimerId !== undefined) return
  if (typeof window.requestIdleCallback === 'function') {
    preloadIdleId = window.requestIdleCallback(() => {
      preloadIdleId = undefined
      preloadMainChunks()
    })
  } else {
    preloadTimerId = window.setTimeout(() => {
      preloadTimerId = undefined
      preloadMainChunks()
    }, 150)
  }
}

function cancelPreload() {
  if (preloadIdleId !== undefined && typeof window.cancelIdleCallback === 'function') {
    window.cancelIdleCallback(preloadIdleId)
    preloadIdleId = undefined
  }
  if (preloadTimerId !== undefined) {
    window.clearTimeout(preloadTimerId)
    preloadTimerId = undefined
  }
}

function updateMaxScroll() {
  cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
}

function applyProgressTransform(ratio: number) {
  if (progressBarRef.value) {
    progressBarRef.value.style.transform = `scaleX(${ratio})`
  }
}

function updateScrollProgress() {
  scrollRafId = 0
  const ratio = Math.max(0, Math.min(1, window.scrollY / cachedMaxScroll))
  applyProgressTransform(ratio)
}

function handleWindowScroll() {
  if (!isUnlocked.value || showEnvelope.value || scrollRafId) return
  scrollRafId = window.requestAnimationFrame(updateScrollProgress)
}

function handleWindowResize() {
  if (!isUnlocked.value || showEnvelope.value) return
  updateMaxScroll()
  handleWindowScroll()
}

function handleUnlockStart() {
  void loadEnvelopeReveal()
  void musicPlayerRef.value?.tryPlay({ showBlockedToast: false })
}

function handleUnlocked() {
  isUnlocked.value = true
  writeSessionUnlocked(true)
  showEnvelope.value = true

  if (unlockAudioTimer !== undefined) window.clearTimeout(unlockAudioTimer)
  unlockAudioTimer = window.setTimeout(() => {
    unlockAudioTimer = undefined
    if (!musicPlayerRef.value?.isPlaying) {
      void musicPlayerRef.value?.tryPlay({ showBlockedToast: true })
    }
  }, 450)
}

function handleEnvelopeOpened() {
  showEnvelope.value = false
  applyProgressTransform(0)
  window.scrollTo({ top: 0 })
}

function handleRelock() {
  window.clearTimeout(unlockAudioTimer)
  unlockAudioTimer = undefined
  cancelPreload()
  musicPlayerRef.value?.pauseMusic(true)
  writeSessionUnlocked(false)
  showEnvelope.value = false
  applyProgressTransform(0)
  isUnlocked.value = false
  window.scrollTo({ top: 0 })
}

function handleMainPointerDown(event: PointerEvent) {
  const target = event.target
  if (
    target instanceof Element &&
    target.closest('button, a, input, textarea, select, [role="dialog"], [data-slot="carousel"]')
  ) {
    return
  }
  canvasFx.sparkleAt(event.clientX, event.clientY)
}

watch([isUnlocked, showEnvelope], ([unlocked, envelope]) => {
  if (unlocked && envelope) {
    scheduleMainChunksPreload()
    applyProgressTransform(0)
  } else if (unlocked && !envelope) {
    void nextTick(() => {
      updateMaxScroll()
      updateScrollProgress()
    })
  } else {
    applyProgressTransform(0)
  }
})

onMounted(() => {
  initAppPreferences()
  if (readSessionUnlocked()) {
    isUnlocked.value = true
    showEnvelope.value = false
  }
  updateMaxScroll()
  if (typeof ResizeObserver !== 'undefined') {
    pageResizeObserver = new ResizeObserver(() => {
      if (!isUnlocked.value || showEnvelope.value) return
      updateMaxScroll()
      handleWindowScroll()
    })
    pageResizeObserver.observe(document.documentElement)
  }
  window.addEventListener('scroll', handleWindowScroll, { passive: true })
  window.addEventListener('resize', handleWindowResize, { passive: true })
})

onBeforeUnmount(() => {
  window.clearTimeout(unlockAudioTimer)
  cancelPreload()
  if (scrollRafId) window.cancelAnimationFrame(scrollRafId)
  pageResizeObserver?.disconnect()
  pageResizeObserver = null
  window.removeEventListener('scroll', handleWindowScroll)
  window.removeEventListener('resize', handleWindowResize)
  cleanupAppPreferences()
})
</script>

<template>
  <TooltipProvider :delay-duration="220">
    <div class="relative min-h-dvh w-full overflow-x-clip">
      <!-- Lớp Canvas duy nhất dùng chung cho confetti & tap-to-sparkle -->
      <EffectsCanvas />

      <!-- Thanh tiến trình đọc siêu mảnh (GPU transform: scaleX, cập nhật trực tiếp DOM) -->
      <div v-if="isUnlocked && !showEnvelope" ref="progressBarRef"
        class="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-blush-300 via-primary to-cream-400 will-change-transform"
        style="transform: scaleX(0)" aria-hidden="true" />

      <!-- Thông báo Sonner đồng bộ giao diện tối ấm -->
      <Toaster theme="dark" position="top-center" :rich-colors="false" :toast-options="{
        class: 'toast-surface',
      }" />

      <!-- ===================== 1. MÀN HÌNH KHÓA ĐẦU VÀO ===================== -->
      <Transition name="scene-switch" mode="out-in">
        <div v-if="!isUnlocked" key="gate-scene" class="relative min-h-dvh w-full">
          <NetflixMarqueeBg :photos="BIRTHDAY_CONFIG.backgroundPhotos" />
          <PasswordGate @unlock-start="handleUnlockStart" @unlocked="handleUnlocked" />
        </div>

        <!-- ===================== 2. MỞ PHONG BÌ THƯ ===================== -->
        <div v-else-if="showEnvelope" key="envelope-scene" class="relative min-h-dvh w-full">
          <FloatingDecor density="light" />
          <EnvelopeReveal @opened="handleEnvelopeOpened" />
        </div>

        <!-- ===================== 3. MÀN HÌNH CHÍNH ===================== -->
        <main v-else key="main-scene" class="relative min-h-dvh w-full pb-28 sm:pb-32"
          @pointerdown="handleMainPointerDown">
          <FloatingDecor density="rich" />

          <div
            class="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 pt-6 sm:gap-16 sm:px-6 sm:pt-10 lg:px-10 lg:pt-12">
            <!-- Thanh tiện ích gọn gàng: Hiệu ứng / Khóa lại -->
            <nav class="flex flex-wrap items-center justify-center gap-2.5" aria-label="Tiện ích giao diện">
              <Button type="button" variant="outline" size="sm" :aria-pressed="effectsEnabled"
                class="border-border text-cocoa-900 hover:bg-blush-50 min-h-11 touch-manipulation rounded-full px-4 py-2 text-xs shadow-xs active:scale-95"
                :class="effectsEnabled ? 'bg-cream-50' : 'bg-blush-100'" @click="toggleEffects">
                <Sparkles class="text-primary size-4" />
                {{ effectsEnabled ? 'Hiệu ứng: Bật' : 'Hiệu ứng: Tắt' }}
              </Button>

              <Button type="button" variant="ghost" size="sm"
                class="text-cocoa-700 hover:bg-blush-100 hover:text-cocoa-900 min-h-11 touch-manipulation rounded-full px-4 py-2 text-xs active:scale-95"
                @click="handleRelock">
                <Lock class="size-4" />
                Khóa lại
              </Button>
            </nav>

            <div class="flex flex-col gap-1.5 sm:gap-2">
              <!-- Phần tiêu đề sinh nhật -->
              <header class="flex flex-col items-center gap-3 text-center sm:gap-4">
                <Badge variant="secondary"
                  class="border-blush-300 bg-cream-50 text-cocoa-700 gap-1.5 rounded-full border px-4 py-1 text-xs font-medium tracking-wider">
                  <Gift class="text-primary size-3.5" />
                  {{ BIRTHDAY_CONFIG.hero.badge }}
                </Badge>

                <h1
                  class="font-display text-cocoa-900 max-w-[18ch] px-2 text-[2.6rem] leading-[1.15] font-bold sm:max-w-none sm:text-6xl lg:text-7xl">
                  {{ BIRTHDAY_CONFIG.hero.title }}
                </h1>

              </header>

              <!-- 5 tấm ảnh chính nổi bật -->
              <FeaturedMemories :memories="BIRTHDAY_CONFIG.featuredMemories" />
            </div>

            <!-- Đếm ngược sinh nhật / kỷ niệm -->
            <BirthdayCountdown />

            <!-- Bánh sinh nhật & thổi nến ước nguyện -->
            <BirthdayCake />

            <!-- Đoạn lời chúc chạy từ dưới lên kiểu credit phim -->
            <ScrollingWish :header="BIRTHDAY_CONFIG.wishHeader" :paragraphs="BIRTHDAY_CONFIG.wishParagraphs" />

            <!-- Phần cuối trang + Lên đầu trang -->
            <BirthdayFooter />
          </div>
        </main>
      </Transition>

      <!-- Nút điều khiển nhạc cố định (chỉ hiện sau khi mở khóa) -->
      <FloatingMusicPlayer ref="musicPlayerRef" :src="BIRTHDAY_CONFIG.music.src" :title="BIRTHDAY_CONFIG.music.title"
        :show-button="isUnlocked" />
    </div>
  </TooltipProvider>
</template>
