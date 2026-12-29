<script setup lang="ts">
import { Heart, MailOpen, Sparkles } from '@lucide/vue'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { BIRTHDAY_CONFIG } from '@/config/birthday'

const emit = defineEmits<{
  (event: 'opened'): void
}>()

const isFlapOpen = ref(false)
let openTimer: number | undefined
let doneTimer: number | undefined

function finishNow() {
  window.clearTimeout(openTimer)
  window.clearTimeout(doneTimer)
  emit('opened')
}

onMounted(() => {
  openTimer = window.setTimeout(() => {
    isFlapOpen.value = true
  }, 160)
  doneTimer = window.setTimeout(() => {
    emit('opened')
  }, 1850)
})

onBeforeUnmount(() => {
  window.clearTimeout(openTimer)
  window.clearTimeout(doneTimer)
})
</script>

<template>
  <section
    class="relative z-10 flex min-h-dvh w-full flex-col items-center justify-center gap-6 px-4 py-10 text-center"
    aria-label="Đang mở thư chúc mừng sinh nhật"
  >
    <Badge
      variant="secondary"
      class="bg-cream-50 border-border text-cocoa-700 gap-1.5 rounded-full border px-4 py-1 text-xs font-medium"
    >
      <Sparkles class="text-cream-400 size-3.5" />
      {{ BIRTHDAY_CONFIG.envelope.badge }}
    </Badge>

    <!-- Phong bì pastel SVG/CSS siêu nhẹ (chỉ transform + opacity) -->
    <button
      type="button"
      class="group relative h-[190px] w-[280px] cursor-pointer touch-manipulation focus-visible:ring-ring focus-visible:ring-3 focus-visible:outline-none sm:h-[220px] sm:w-[330px]"
      :aria-label="BIRTHDAY_CONFIG.envelope.openLabel"
      @click="finishNow"
    >
      <!-- Tờ thư bên trong nhô lên -->
      <div
        class="bg-cream-50 border-blush-200 absolute inset-x-4 top-4 bottom-6 flex flex-col items-center justify-center gap-1.5 rounded-2xl border px-4 shadow-sm"
        :class="isFlapOpen ? 'envelope-letter-open' : 'translate-y-6 opacity-80'"
      >
        <Heart class="fill-primary text-primary size-5" />
        <p class="font-display text-cocoa-900 text-2xl font-bold sm:text-3xl">
          {{ BIRTHDAY_CONFIG.hero.title }}
        </p>
      </div>

      <!-- Thân phong bì -->
      <div
        class="bg-blush-100 border-blush-300 absolute inset-x-0 bottom-0 h-[78%] overflow-hidden rounded-2xl border shadow-md"
      >
        <svg viewBox="0 0 320 170" class="h-full w-full" aria-hidden="true">
          <polygon points="0,0 160,96 0,170" class="fill-blush-200/75" />
          <polygon points="320,0 160,96 320,170" class="fill-blush-200/75" />
          <polygon points="0,170 160,82 320,170" class="fill-blush-50" />
        </svg>
      </div>

      <!-- Nắp phong bì mở lật theo trục X -->
      <div
        class="absolute inset-x-0 top-[22%] h-[50%] origin-top transition-transform duration-500 ease-out"
        :style="{
          transform: isFlapOpen ? 'perspective(650px) rotateX(165deg)' : 'perspective(650px) rotateX(0deg)',
          zIndex: isFlapOpen ? 0 : 10,
        }"
      >
        <svg viewBox="0 0 320 110" class="h-full w-full" aria-hidden="true">
          <polygon points="0,0 320,0 160,104" class="fill-blush-200 stroke-blush-300" stroke-width="2" />
        </svg>
      </div>

      <!-- Con dấu sáp trái tim -->
      <span
        class="bg-primary text-primary-foreground absolute top-[47%] left-1/2 z-20 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white/80 shadow-sm transition-transform duration-300"
        :class="isFlapOpen ? 'scale-0 opacity-0' : 'scale-100 opacity-100'"
      >
        <Heart class="size-5 fill-current" />
      </span>
    </button>

    <div class="space-y-1.5">
      <h2 class="font-display text-cocoa-900 text-3xl font-bold sm:text-4xl">
        {{ BIRTHDAY_CONFIG.envelope.title }}
      </h2>
      <p class="text-cocoa-700 mx-auto max-w-[34ch] text-xs leading-relaxed sm:text-sm">
        {{ BIRTHDAY_CONFIG.envelope.subtitle }}
      </p>
    </div>

    <Button
      type="button"
      class="bg-primary text-primary-foreground hover:bg-primary/90 min-h-11 touch-manipulation rounded-full px-6 shadow-sm active:scale-95"
      @click="finishNow"
    >
      <MailOpen class="size-4" />
      {{ BIRTHDAY_CONFIG.envelope.openLabel }}
    </Button>
  </section>
</template>
