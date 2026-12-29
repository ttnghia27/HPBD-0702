<script setup lang="ts">
import { Heart, Shuffle, Sparkles } from '@lucide/vue'
import { computed, ref, shallowRef } from 'vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useScrollReveal } from '@/composables/useScrollReveal'
import { BIRTHDAY_CONFIG } from '@/config/birthday'

const sectionRef = shallowRef<HTMLElement | null>(null)
const { isVisible } = useScrollReveal(sectionRef)

const cfg = BIRTHDAY_CONFIG.wishJar
const totalNotes = cfg.notes.length

const currentNote = ref<string | null>(null)
const drawKey = ref(0)
const remainingIndices = ref<number[]>([])
const seenCount = ref(0)

const progressText = computed(() =>
  seenCount.value > 0 ? `Đã mở ${seenCount.value}/${totalNotes} điều ước` : `${totalNotes} mẩu nhắn đang chờ em`,
)

function refillPool() {
  remainingIndices.value = Array.from({ length: totalNotes }, (_, idx) => idx)
}

function drawWish() {
  if (!totalNotes) return
  if (remainingIndices.value.length === 0) {
    refillPool()
    seenCount.value = 0
  }

  const pickPos = Math.floor(Math.random() * remainingIndices.value.length)
  const [noteIdx] = remainingIndices.value.splice(pickPos, 1)
  if (noteIdx === undefined) return

  currentNote.value = cfg.notes[noteIdx] ?? null
  seenCount.value += 1
  drawKey.value += 1
}
</script>

<template>
  <section
    ref="sectionRef"
    class="content-auto reveal-section mx-auto w-full max-w-2xl"
    :class="{ 'is-visible': isVisible }"
    aria-label="Lọ điều ước nhỏ"
  >
    <Card
      class="bg-cream-50 border-border flex flex-col items-center gap-4 rounded-[2rem] border px-4 py-6 text-center shadow-sm sm:px-8 sm:py-8"
    >
      <Badge
        variant="secondary"
        class="border-blush-300 bg-blush-50 text-cocoa-700 gap-1.5 rounded-full border px-3.5 py-1 text-xs font-medium"
      >
        <Sparkles class="text-cream-400 size-3.5" />
        {{ cfg.badge }}
      </Badge>

      <div class="space-y-1">
        <h2 class="font-display text-cocoa-900 text-3xl leading-tight font-bold sm:text-4xl">
          {{ cfg.title }}
        </h2>
        <p class="text-cocoa-700 mx-auto max-w-[40ch] text-xs leading-relaxed sm:text-sm">
          {{ cfg.subtitle }}
        </p>
      </div>

      <!-- Minh họa lọ thủy tinh nhỏ chứa giấy gấp điều ước -->
      <svg viewBox="0 0 120 116" class="h-[88px] w-[92px]" aria-hidden="true">
        <!-- Nắp lọ -->
        <rect x="38" y="8" width="44" height="14" rx="5" class="fill-cream-300 stroke-border" stroke-width="2" />
        <rect x="44" y="22" width="32" height="8" rx="2" class="fill-blush-100 stroke-blush-300" stroke-width="1.5" />
        <!-- Thân lọ -->
        <path
          d="M36 30 H84 Q96 34 96 50 V94 Q96 108 82 108 H38 Q24 108 24 94 V50 Q24 34 36 30 Z"
          class="fill-blush-50 stroke-blush-300"
          stroke-width="2"
        />
        <!-- Các cuộn giấy điều ước pastel bên trong -->
        <rect x="36" y="74" width="22" height="12" rx="6" transform="rotate(-16 47 80)" class="fill-cream-200 stroke-cream-300" stroke-width="1.2" />
        <rect x="60" y="78" width="22" height="12" rx="6" transform="rotate(14 71 84)" class="fill-blush-200 stroke-blush-300" stroke-width="1.2" />
        <rect x="48" y="60" width="22" height="11" rx="5.5" transform="rotate(-8 59 65)" class="fill-blush-300/80 stroke-white/70" stroke-width="1" />
        <circle cx="44" cy="48" r="3" class="fill-cream-400" />
        <circle cx="76" cy="54" r="2.5" class="fill-primary/70" />
      </svg>

      <!-- Mẩu giấy vừa rút -->
      <div class="min-h-[82px] w-full max-w-md">
        <Transition name="scene-switch" mode="out-in">
          <div
            v-if="currentNote"
            :key="drawKey"
            class="bg-cream-100 border-border flex flex-col items-center gap-1.5 rounded-2xl border px-5 py-4 shadow-xs"
            role="status"
          >
            <Heart class="fill-primary text-primary size-4" />
            <p class="font-serif text-cocoa-900 text-lg leading-relaxed font-medium italic">
              “{{ currentNote }}”
            </p>
          </div>
          <div
            v-else
            key="empty"
            class="bg-blush-50/70 border-border text-cocoa-700 flex min-h-[82px] items-center justify-center rounded-2xl border border-dashed px-4 py-3 text-xs"
          >
            Bấm nút bên dưới để mở mẩu lời chúc đầu tiên nha ♡
          </div>
        </Transition>
      </div>

      <div class="flex flex-col items-center gap-2">
        <Button
          type="button"
          class="bg-primary text-primary-foreground hover:bg-primary/90 min-h-11 touch-manipulation rounded-full px-6 shadow-sm active:scale-95"
          @click="drawWish"
        >
          <Shuffle class="size-4" />
          {{ currentNote ? 'Rút thêm lời chúc khác' : cfg.drawButtonLabel }}
        </Button>
        <span class="text-cocoa-700 text-xs tabular-nums">{{ progressText }}</span>
      </div>
    </Card>
  </section>
</template>
