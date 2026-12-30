<script setup lang="ts">
import { CalendarHeart, Sparkles } from '@lucide/vue'
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { useAppPreferences } from '@/composables/useAppPreferences'
import { useScrollReveal } from '@/composables/useScrollReveal'
import { BIRTHDAY_CONFIG } from '@/config/birthday'

const { isPageVisible } = useAppPreferences()

const sectionRef = shallowRef<HTMLElement | null>(null)
const { isVisible } = useScrollReveal(sectionRef)

const nowMs = ref(Date.now())
let intervalId: number | undefined
let visibilityObserver: IntersectionObserver | null = null
let isInViewport = false

const cfg = BIRTHDAY_CONFIG.countdown

const stats = computed(() => {
  const now = new Date(nowMs.value)
  const isToday =
    now.getMonth() + 1 === cfg.birthMonth && now.getDate() === cfg.birthDay

  let nextYear = now.getFullYear()
  let nextBirthday = new Date(nextYear, cfg.birthMonth - 1, cfg.birthDay, 0, 0, 0, 0)
  if (nextBirthday.getTime() <= now.getTime() && !isToday) {
    nextYear += 1
    nextBirthday = new Date(nextYear, cfg.birthMonth - 1, cfg.birthDay, 0, 0, 0, 0)
  }

  const diffMs = Math.max(0, nextBirthday.getTime() - now.getTime())
  const totalSec = Math.floor(diffMs / 1000)
  const days = Math.floor(totalSec / 86400)
  const hours = Math.floor((totalSec % 86400) / 3600)
  const minutes = Math.floor((totalSec % 3600) / 60)
  const seconds = totalSec % 60

  const birthDate = new Date(cfg.birthYear, cfg.birthMonth - 1, cfg.birthDay, 0, 0, 0, 0)
  const daysAlive = Math.max(0, Math.floor((now.getTime() - birthDate.getTime()) / 86400000))

  return {
    isToday,
    days,
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
    daysAlive: daysAlive.toLocaleString('vi-VN'),
  }
})

function stopTimer() {
  if (intervalId !== undefined) {
    window.clearInterval(intervalId)
    intervalId = undefined
  }
}

function startTimer() {
  if (intervalId !== undefined || !isPageVisible.value || !isInViewport || stats.value.isToday) {
    return
  }
  nowMs.value = Date.now()
  intervalId = window.setInterval(() => {
    nowMs.value = Date.now()
  }, 1000)
}

watch(isPageVisible, (visible) => {
  if (visible) startTimer()
  else stopTimer()
})

onMounted(() => {
  if (sectionRef.value && typeof IntersectionObserver !== 'undefined') {
    visibilityObserver = new IntersectionObserver(
      (entries) => {
        isInViewport = entries.some((entry) => entry.isIntersecting)
        if (isInViewport) startTimer()
        else stopTimer()
      },
      { threshold: 0.05 },
    )
    visibilityObserver.observe(sectionRef.value)
  } else {
    isInViewport = true
    startTimer()
  }
})

onBeforeUnmount(() => {
  stopTimer()
  visibilityObserver?.disconnect()
  visibilityObserver = null
})
</script>

<template>
  <section
    ref="sectionRef"
    class="content-auto reveal-section mx-auto w-full max-w-2xl"
    :class="{ 'is-visible': isVisible }"
    aria-label="Đếm ngược sinh nhật"
  >
    <Card
      class="bg-cream-50 border-border flex min-h-[340px] flex-col items-center justify-center gap-4 rounded-[2rem] border px-5 py-7 text-center shadow-sm sm:min-h-[360px] sm:px-8 sm:py-8"
    >
      <Badge
        variant="secondary"
        class="border-blush-300 bg-blush-50 text-cocoa-700 gap-1.5 rounded-full border px-3.5 py-1 text-xs font-medium"
      >
        <CalendarHeart class="text-primary size-3.5" />
        {{ stats.isToday ? 'Ngày đặc biệt nhất năm' : cfg.upcomingLabel }}
      </Badge>

      <template v-if="stats.isToday">
        <div class="space-y-1.5">
          <h2 class="font-display text-cocoa-900 text-3xl font-bold sm:text-4xl">
            {{ cfg.todayTitle }}
          </h2>
          <p class="text-cocoa-700 mx-auto max-w-[40ch] text-sm leading-relaxed">
            {{ cfg.todaySubtitle }}
          </p>
        </div>
      </template>

      <template v-else>
        <div
          class="grid w-full max-w-md grid-cols-4 gap-2 sm:gap-3"
          role="timer"
          aria-live="off"
        >
          <div
            v-for="unit in [
              { label: 'Ngày', value: stats.days },
              { label: 'Giờ', value: stats.hours },
              { label: 'Phút', value: stats.minutes },
              { label: 'Giây', value: stats.seconds },
            ]"
            :key="unit.label"
            class="bg-blush-50 border-border flex flex-col items-center justify-center rounded-2xl border py-3"
          >
            <span class="font-sans text-cocoa-900 text-xl font-bold tabular-nums sm:text-2xl">
              {{ unit.value }}
            </span>
            <span class="text-cocoa-700 text-[11px] font-medium">
              {{ unit.label }}
            </span>
          </div>
        </div>
      </template>

      <p class="text-cocoa-700 flex flex-wrap items-center justify-center gap-1.5 text-xs">
        <Sparkles class="text-cream-400 size-3.5" />
        <span>{{ cfg.milestoneLabel }}</span>
        <strong class="text-cocoa-900 font-semibold tabular-nums">{{ stats.daysAlive }} ngày</strong>
        <span>♡</span>
      </p>
    </Card>
  </section>
</template>
