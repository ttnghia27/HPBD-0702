<script setup lang="ts">
import { ArrowUp, Cake, Heart, LockKeyholeOpen, Sparkles } from '@lucide/vue'
import { computed, ref, watch } from 'vue'
import { toast } from 'vue-sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useCanvasFx } from '@/composables/useCanvasFx'
import { BIRTHDAY_CONFIG } from '@/config/birthday'

const props = defineProps<{
  wishCompleted: boolean
}>()

const canvasFx = useCanvasFx()
const cfg = BIRTHDAY_CONFIG.secretPostscript

const tapCount = ref(0)
const hasNotified = ref(false)

const isUnlocked = computed(
  () => props.wishCompleted || tapCount.value >= cfg.unlockTaps,
)

function notifySecretUnlocked() {
  if (hasNotified.value) return
  hasNotified.value = true
  canvasFx.burstConfetti(0.5, 0.72)
  toast.success('Đã mở khóa Tái bút bí mật ♡', {
    description: 'Cuộn xuống một chút để đọc đoạn P.S. nhé!',
    duration: 3200,
  })
}

watch(isUnlocked, (unlocked) => {
  if (unlocked) notifySecretUnlocked()
})

function handleSecretTap(event: MouseEvent) {
  canvasFx.sparkleAt(event.clientX, event.clientY)
  if (!isUnlocked.value) {
    tapCount.value += 1
  }
}

function scrollToTop() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({
    top: 0,
    behavior: reduced ? 'auto' : 'smooth',
  })
}
</script>

<template>
  <footer class="flex flex-col items-center gap-4 pt-2 text-center">
    <!-- Biểu tượng bánh kem / trái tim ẩn Easter Egg -->
    <button
      type="button"
      class="bg-cream-50 border-border hover:bg-blush-50 active:bg-blush-100 relative flex size-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border shadow-xs transition-transform duration-150 active:scale-90 focus-visible:ring-ring focus-visible:ring-3 focus-visible:outline-none"
      :aria-label="
        isUnlocked
          ? 'Tái bút bí mật đã mở'
          : `Chạm để mở bí mật (${tapCount}/${cfg.unlockTaps})`
      "
      @click="handleSecretTap"
    >
      <Heart v-if="isUnlocked" class="fill-primary text-primary size-5" />
      <Cake v-else class="text-primary size-5" />
    </button>

    <p v-if="!isUnlocked" class="text-cocoa-700/85 max-w-[36ch] text-xs leading-relaxed">
      {{ cfg.triggerHint }}
      <span v-if="tapCount > 0" class="text-primary font-semibold tabular-nums">
        ({{ tapCount }}/{{ cfg.unlockTaps }})
      </span>
    </p>

    <!-- Đoạn Tái bút (P.S.) bí mật -->
    <Transition name="scene-switch">
      <Card
        v-if="isUnlocked"
        class="bg-cream-50 border-blush-300/70 mx-auto w-full max-w-xl gap-3 rounded-[2rem] border px-5 py-6 text-center shadow-sm sm:px-8"
        role="region"
        aria-label="Tái bút bí mật"
      >
        <div class="flex flex-col items-center gap-2">
          <Badge
            variant="secondary"
            class="border-blush-300 bg-blush-50 text-cocoa-700 gap-1.5 rounded-full border px-3 py-0.5 text-xs font-medium"
          >
            <LockKeyholeOpen class="text-primary size-3.5" />
            {{ cfg.badge }}
          </Badge>
          <h3 class="font-display text-cocoa-900 flex items-center gap-1.5 text-3xl font-bold">
            <Sparkles class="text-cream-400 size-4" />
            {{ cfg.title }}
          </h3>
        </div>

        <div class="space-y-3">
          <p
            v-for="(paragraph, idx) in cfg.paragraphs"
            :key="idx"
            class="font-serif text-cocoa-900 text-lg leading-relaxed"
          >
            {{ paragraph }}
          </p>
        </div>

        <p class="font-display text-primary pt-1 text-2xl font-bold">
          {{ cfg.signOff }}
        </p>
      </Card>
    </Transition>

    <div class="text-cocoa-700/85 flex items-center gap-2 pt-2 text-xs">
      <span>Làm bằng cả tấm lòng dành riêng cho {{ BIRTHDAY_CONFIG.recipientName }}</span>
    </div>

    <p class="font-display text-cocoa-900/80 text-xl">
      {{ BIRTHDAY_CONFIG.specialDate }}
    </p>

    <Button
      type="button"
      variant="outline"
      class="border-blush-300 bg-cream-50 text-cocoa-900 hover:bg-blush-50 min-h-11 touch-manipulation rounded-full px-5 active:scale-95"
      @click="scrollToTop"
    >
      <ArrowUp class="text-primary size-4" />
      Trở lại đầu trang
    </Button>
  </footer>
</template>
