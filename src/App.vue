<script setup lang="ts">
import {
  BatteryCharging,
  Gift,
  Heart,
  Lock,
  Moon,
  Sparkles,
  Star,
  Sun,
} from '@lucide/vue'
import { defineAsyncComponent, onBeforeUnmount, onMounted, ref, watch } from 'vue'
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

const EnvelopeReveal = defineAsyncComponent(
  () => import('@/components/EnvelopeReveal.vue'),
)
const FeaturedMemories = defineAsyncComponent(
  () => import('@/components/FeaturedMemories.vue'),
)
const ScrollingWish = defineAsyncComponent(
  () => import('@/components/ScrollingWish.vue'),
)
const BirthdayCountdown = defineAsyncComponent(
  () => import('@/components/BirthdayCountdown.vue'),
)
const BirthdayCake = defineAsyncComponent(
  () => import('@/components/BirthdayCake.vue'),
)
const WishJar = defineAsyncComponent(
  () => import('@/components/WishJar.vue'),
)
const BirthdayFooter = defineAsyncComponent(
  () => import('@/components/BirthdayFooter.vue'),
)

const {
  isCandlelight,
  effectsEnabled,
  isBatterySaver,
  canAnimate,
  toggleCandlelight,
  toggleEffects,
  toggleBatterySaver,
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
const wishCompleted = ref(false)
const scrollProgress = ref(0)

const musicPlayerRef = ref<InstanceType<typeof FloatingMusicPlayer> | null>(null)
let unlockAudioTimer: number | undefined
let scrollRafId = 0

function updateScrollProgress() {
  scrollRafId = 0
  const doc = document.documentElement
  const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight)
  const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll))
  scrollProgress.value = ratio
}

function handleWindowScroll() {
  if (!isUnlocked.value || showEnvelope.value || scrollRafId) return
  scrollRafId = window.requestAnimationFrame(updateScrollProgress)
}

function handleUnlockStart() {
  void musicPlayerRef.value?.tryPlay({ showBlockedToast: false })
}

function handleUnlocked() {
  isUnlocked.value = true
  writeSessionUnlocked(true)
  showEnvelope.value = canAnimate.value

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
  scrollProgress.value = 0
  window.scrollTo({ top: 0 })
}

function handleRelock() {
  window.clearTimeout(unlockAudioTimer)
  musicPlayerRef.value?.pauseMusic(true)
  writeSessionUnlocked(false)
  showEnvelope.value = false
  wishCompleted.value = false
  scrollProgress.value = 0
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

watch(isUnlocked, (unlocked) => {
  if (unlocked) {
    updateScrollProgress()
  } else {
    scrollProgress.value = 0
  }
})

onMounted(() => {
  initAppPreferences()
  if (readSessionUnlocked()) {
    isUnlocked.value = true
    showEnvelope.value = false
  }
  window.addEventListener('scroll', handleWindowScroll, { passive: true })
  window.addEventListener('resize', handleWindowScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.clearTimeout(unlockAudioTimer)
  if (scrollRafId) window.cancelAnimationFrame(scrollRafId)
  window.removeEventListener('scroll', handleWindowScroll)
  window.removeEventListener('resize', handleWindowScroll)
  cleanupAppPreferences()
})
</script>

<template>
  <TooltipProvider :delay-duration="220">
    <div class="relative min-h-dvh w-full overflow-x-clip">
      <!-- Lớp Canvas duy nhất dùng chung cho confetti & tap-to-sparkle -->
      <EffectsCanvas />

      <!-- Thanh tiến trình đọc siêu mảnh (GPU transform: scaleX) -->
      <div
        v-if="isUnlocked && !showEnvelope"
        class="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-blush-300 via-primary to-cream-400 will-change-transform"
        :style="{ transform: `scaleX(${scrollProgress})` }"
        aria-hidden="true"
      />

      <!-- Thông báo Sonner đồng bộ cả chế độ sáng & Ánh nến -->
      <Toaster
        position="top-center"
        :rich-colors="false"
        :toast-options="{
          class: 'toast-surface',
        }"
      />

      <!-- ===================== 1. MÀN HÌNH KHÓA ĐẦU VÀO ===================== -->
      <Transition name="scene-switch" mode="out-in">
        <div
          v-if="!isUnlocked"
          key="gate-scene"
          class="relative min-h-dvh w-full"
        >
          <NetflixMarqueeBg :photos="BIRTHDAY_CONFIG.backgroundPhotos" />
          <FloatingDecor density="light" />
          <PasswordGate
            @unlock-start="handleUnlockStart"
            @unlocked="handleUnlocked"
          />
        </div>

        <!-- ===================== 2. MỞ PHONG BÌ THƯ ===================== -->
        <div
          v-else-if="showEnvelope"
          key="envelope-scene"
          class="relative min-h-dvh w-full"
        >
          <FloatingDecor density="light" />
          <EnvelopeReveal @opened="handleEnvelopeOpened" />
        </div>

        <!-- ===================== 3. MÀN HÌNH CHÍNH ===================== -->
        <main
          v-else
          key="main-scene"
          class="relative min-h-dvh w-full pb-28 sm:pb-32"
          @pointerdown="handleMainPointerDown"
        >
          <FloatingDecor density="rich" />

          <div
            class="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 pt-6 sm:gap-16 sm:px-6 sm:pt-10 lg:px-10 lg:pt-12"
          >
            <!-- Thanh tiện ích gọn gàng: Ánh nến / Hiệu ứng / Tiết kiệm pin / Khóa lại -->
            <nav
              class="flex flex-wrap items-center justify-center gap-2"
              aria-label="Tiện ích giao diện"
            >
              <Button
                type="button"
                variant="outline"
                size="sm"
                :aria-pressed="isCandlelight"
                class="bg-cream-50 border-border text-cocoa-900 hover:bg-blush-50 min-h-11 touch-manipulation rounded-full px-3.5 text-xs shadow-xs active:scale-95"
                @click="toggleCandlelight"
              >
                <Sun v-if="isCandlelight" class="text-cream-400 size-4" />
                <Moon v-else class="text-cocoa-700 size-4" />
                {{ isCandlelight ? 'Sáng dịu' : 'Ánh nến' }}
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                :aria-pressed="effectsEnabled"
                class="border-border text-cocoa-900 hover:bg-blush-50 min-h-11 touch-manipulation rounded-full px-3.5 text-xs shadow-xs active:scale-95"
                :class="effectsEnabled ? 'bg-cream-50' : 'bg-blush-100'"
                @click="toggleEffects"
              >
                <Sparkles class="text-primary size-4" />
                {{ effectsEnabled ? 'Hiệu ứng: Bật' : 'Hiệu ứng: Tắt' }}
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                :aria-pressed="isBatterySaver"
                class="border-border text-cocoa-900 hover:bg-blush-50 min-h-11 touch-manipulation rounded-full px-3.5 text-xs shadow-xs active:scale-95"
                :class="isBatterySaver ? 'bg-blush-100' : 'bg-cream-50'"
                @click="toggleBatterySaver"
              >
                <BatteryCharging class="text-primary size-4" />
                {{ isBatterySaver ? 'Tiết kiệm pin: Bật' : 'Tiết kiệm pin' }}
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                class="text-cocoa-700 hover:bg-blush-100 hover:text-cocoa-900 min-h-11 touch-manipulation rounded-full px-3.5 text-xs active:scale-95"
                @click="handleRelock"
              >
                <Lock class="size-4" />
                Khóa lại
              </Button>
            </nav>

            <!-- Phần tiêu đề sinh nhật -->
            <header class="flex flex-col items-center gap-3 text-center sm:gap-4">
              <Badge
                variant="secondary"
                class="border-blush-300 bg-cream-50 text-cocoa-700 gap-1.5 rounded-full border px-4 py-1 text-xs font-medium tracking-wider"
              >
                <Gift class="text-primary size-3.5" />
                {{ BIRTHDAY_CONFIG.hero.badge }}
              </Badge>

              <h1
                class="font-display text-cocoa-900 max-w-[18ch] px-2 text-[2.6rem] leading-[1.15] font-bold sm:max-w-none sm:text-6xl lg:text-7xl"
              >
                {{ BIRTHDAY_CONFIG.hero.title }}
              </h1>

              <div class="flex items-center justify-center gap-3 py-0.5">
                <span class="via-blush-300 h-px w-14 bg-gradient-to-r from-transparent sm:w-24" />
                <Star class="fill-cream-300 text-cream-400 size-3.5" />
                <Heart class="fill-primary/80 text-primary size-4" />
                <Star class="fill-cream-300 text-cream-400 size-3.5" />
                <span class="via-blush-300 h-px w-14 bg-gradient-to-l from-transparent sm:w-24" />
              </div>

              <p
                class="font-serif text-cocoa-700 max-w-[46ch] text-lg leading-relaxed italic sm:text-xl"
              >
                {{ BIRTHDAY_CONFIG.hero.subtitle }}
              </p>
            </header>

            <!-- 5 tấm ảnh chính nổi bật -->
            <FeaturedMemories :memories="BIRTHDAY_CONFIG.featuredMemories" />

            <!-- Đếm ngược sinh nhật / kỷ niệm -->
            <BirthdayCountdown />

            <!-- Bánh sinh nhật & thổi nến ước nguyện -->
            <BirthdayCake />

            <!-- Đoạn lời chúc chạy từ dưới lên kiểu credit phim -->
            <ScrollingWish
              :header="BIRTHDAY_CONFIG.wishHeader"
              :paragraphs="BIRTHDAY_CONFIG.wishParagraphs"
              @finished-reading="wishCompleted = true"
            />

            <!-- Lọ điều ước nhỏ -->
            <WishJar />

            <!-- Phần cuối trang + Tái bút bí mật + Lên đầu trang -->
            <BirthdayFooter :wish-completed="wishCompleted" />
          </div>
        </main>
      </Transition>

      <!-- Nút điều khiển nhạc cố định (chỉ hiện sau khi mở khóa) -->
      <FloatingMusicPlayer
        ref="musicPlayerRef"
        :src="BIRTHDAY_CONFIG.music.src"
        :title="BIRTHDAY_CONFIG.music.title"
        :show-button="isUnlocked"
      />
    </div>
  </TooltipProvider>
</template>
