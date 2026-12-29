<script setup lang="ts">
import { Cake, Flame, RotateCcw, Sparkles } from '@lucide/vue'
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { toast } from 'vue-sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useAppPreferences } from '@/composables/useAppPreferences'
import { useCanvasFx } from '@/composables/useCanvasFx'
import { useScrollReveal } from '@/composables/useScrollReveal'
import { BIRTHDAY_CONFIG } from '@/config/birthday'

const { canAnimate } = useAppPreferences()
const canvasFx = useCanvasFx()

const sectionRef = shallowRef<HTMLElement | null>(null)
const { isVisible } = useScrollReveal(sectionRef)

const cfg = BIRTHDAY_CONFIG.cake
const candlesLit = ref<boolean[]>(Array.from({ length: cfg.candleCount }, () => true))
const showSmoke = ref(false)
const isInViewport = ref(false)

let visibilityObserver: IntersectionObserver | null = null
let smokeTimer: number | undefined

const allExtinguished = computed(() => candlesLit.value.every((lit) => !lit))
const litCount = computed(() => candlesLit.value.filter(Boolean).length)
const shouldFlicker = computed(() => canAnimate.value && isInViewport.value)

function onAllBlown() {
  showSmoke.value = true
  window.clearTimeout(smokeTimer)
  smokeTimer = window.setTimeout(() => {
    showSmoke.value = false
  }, 1300)
  canvasFx.burstConfetti(0.5, 0.52)
  toast.success(cfg.wishUnlockedTitle, {
    description: 'Mọi điều tốt đẹp nhất sẽ đến với em nha ♡',
    duration: 3200,
  })
}

function extinguishCandle(index: number) {
  if (!candlesLit.value[index]) return
  const next = [...candlesLit.value]
  next[index] = false
  candlesLit.value = next
  if (next.every((lit) => !lit)) {
    onAllBlown()
  }
}

function blowAllCandles() {
  if (allExtinguished.value) return
  candlesLit.value = candlesLit.value.map(() => false)
  onAllBlown()
}

function relightCandles() {
  window.clearTimeout(smokeTimer)
  showSmoke.value = false
  candlesLit.value = candlesLit.value.map(() => true)
}

onMounted(() => {
  if (sectionRef.value && typeof IntersectionObserver !== 'undefined') {
    visibilityObserver = new IntersectionObserver(
      (entries) => {
        isInViewport.value = entries.some((entry) => entry.isIntersecting)
      },
      { threshold: 0.08 },
    )
    visibilityObserver.observe(sectionRef.value)
  } else {
    isInViewport.value = true
  }
})

onBeforeUnmount(() => {
  window.clearTimeout(smokeTimer)
  visibilityObserver?.disconnect()
  visibilityObserver = null
})
</script>

<template>
  <section
    ref="sectionRef"
    class="content-auto reveal-section mx-auto w-full max-w-2xl"
    :class="{ 'is-visible': isVisible }"
    aria-label="Thổi nến ước nguyện sinh nhật"
  >
    <Card
      class="bg-cream-50 border-border flex flex-col items-center gap-4 rounded-[2rem] border px-4 py-6 text-center shadow-sm sm:px-8 sm:py-8"
    >
      <Badge
        variant="secondary"
        class="border-cream-300 bg-cream-100 text-cocoa-700 gap-1.5 rounded-full border px-3.5 py-1 text-xs font-medium"
      >
        <Cake class="text-primary size-3.5" />
        {{ cfg.badge }}
      </Badge>

      <div class="space-y-1">
        <h2 class="font-display text-cocoa-900 text-3xl leading-tight font-bold sm:text-4xl">
          {{ cfg.title }}
        </h2>
        <p class="text-cocoa-700 mx-auto max-w-[38ch] text-xs leading-relaxed sm:text-sm">
          {{ cfg.instruction }}
        </p>
      </div>

      <!-- Bánh sinh nhật tối giản + nến cắm trực tiếp lên lớp kem -->
      <div class="relative flex flex-col items-center pt-3 pb-1 select-none">
        <!-- Hàng 5 ngọn nến -->
        <div class="relative z-10 -mb-3.5 flex items-end justify-center gap-1.5 sm:-mb-4 sm:gap-2.5">
          <button
            v-for="(lit, idx) in candlesLit"
            :key="idx"
            type="button"
            class="group relative flex min-h-11 w-8 cursor-pointer touch-manipulation flex-col items-center pt-7 pb-0 focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none sm:w-9"
            :aria-label="lit ? `Thổi tắt ngọn nến thứ ${idx + 1}` : `Ngọn nến thứ ${idx + 1} đã tắt`"
            :disabled="!lit"
            @click="extinguishCandle(idx)"
          >
            <!-- Ngọn lửa -->
            <span
              v-if="lit"
              class="candle-flame absolute top-0 flex flex-col items-center"
              :class="{ 'is-active': shouldFlicker }"
              :style="{ animationDelay: `${idx * 0.17}s` }"
            >
              <span
                class="block h-5 w-3.5 rounded-[50%_50%_50%_50%/68%_68%_32%_32%] bg-gradient-to-t from-amber-500 via-amber-300 to-yellow-100"
              />
            </span>

            <!-- Làn khói mờ nhẹ sau khi tắt -->
            <span
              v-else-if="showSmoke"
              class="candle-smoke bg-cocoa-700/35 pointer-events-none absolute top-2 h-3.5 w-2 rounded-full"
              :style="{ '--smoke-x': idx % 2 === 0 ? '-6px' : '7px' }"
            />

            <!-- Bấc nến -->
            <span class="bg-cocoa-900 block h-2 w-[2px] rounded-t-full" />

            <!-- Thân nến (chân bo tròn cắm gọn lên mặt kem) -->
            <span
              class="border-white/70 block h-10 w-3 rounded-t-sm rounded-b-[4px] border-x border-b sm:h-11 sm:w-3.5"
              :class="idx % 2 === 0 ? 'bg-blush-300' : 'bg-cream-300'"
            />
          </button>
        </div>

        <!-- Chiếc bánh kem pastel SVG gọn nhẹ (cắt khoảng trống phía trên để nến cắm sát kem) -->
        <svg
          viewBox="0 30 240 82"
          class="h-[76px] w-[224px] sm:h-[88px] sm:w-[256px]"
          aria-hidden="true"
        >
          <!-- Đĩa bánh -->
          <ellipse cx="120" cy="99" rx="108" ry="10" class="fill-blush-100 stroke-blush-200" stroke-width="2" />
          <!-- Tầng bánh dưới -->
          <rect x="28" y="48" width="184" height="50" rx="14" class="fill-blush-200 stroke-white/80" stroke-width="2" />
          <!-- Lớp kem chảy -->
          <path
            d="M28 54 Q46 72 62 56 Q80 74 98 56 Q120 76 142 56 Q160 74 178 56 Q194 72 212 54 L212 44 Q212 34 200 34 L40 34 Q28 34 28 44 Z"
            class="fill-cream-100"
          />
          <!-- Điểm trang trí nhỏ trên thân bánh -->
          <circle cx="64" cy="79" r="3.5" class="fill-cream-300" />
          <circle cx="100" cy="83" r="3.5" class="fill-primary/70" />
          <circle cx="140" cy="83" r="3.5" class="fill-cream-300" />
          <circle cx="176" cy="79" r="3.5" class="fill-primary/70" />
        </svg>
      </div>

      <!-- Lời chúc đặc biệt hiện ra khi tắt hết nến -->
      <Transition name="scene-switch">
        <div
          v-if="allExtinguished"
          class="bg-blush-50 border-border max-w-[44ch] space-y-1.5 rounded-2xl border px-4 py-3.5"
          role="status"
        >
          <p class="text-cocoa-900 flex items-center justify-center gap-1.5 text-sm font-semibold">
            <Sparkles class="text-cream-400 size-4" />
            {{ cfg.wishUnlockedTitle }}
          </p>
          <p class="text-cocoa-700 text-xs leading-relaxed sm:text-[13px]">
            {{ cfg.wishUnlockedText }}
          </p>
        </div>
      </Transition>

      <div class="flex flex-wrap items-center justify-center gap-2.5">
        <Button
          v-if="!allExtinguished"
          type="button"
          class="bg-primary text-primary-foreground hover:bg-primary/90 min-h-11 touch-manipulation rounded-full px-6 shadow-sm active:scale-95"
          @click="blowAllCandles"
        >
          <Flame class="size-4" />
          {{ cfg.blowButtonLabel }}
          <span class="opacity-85">({{ litCount }})</span>
        </Button>

        <Button
          v-else
          type="button"
          variant="outline"
          class="border-blush-300 bg-surface-elevated text-cocoa-900 hover:bg-blush-50 min-h-11 touch-manipulation rounded-full px-5 active:scale-95"
          @click="relightCandles"
        >
          <RotateCcw class="text-primary size-4" />
          {{ cfg.relightButtonLabel }}
        </Button>
      </div>
    </Card>
  </section>
</template>
