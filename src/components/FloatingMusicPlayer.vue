<script setup lang="ts">
import { Disc3, Music, VolumeX, X } from '@lucide/vue'
import { computed, onBeforeUnmount, ref, shallowRef } from 'vue'
import { toast } from 'vue-sonner'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useAppPreferences } from '@/composables/useAppPreferences'
import { BIRTHDAY_CONFIG } from '@/config/birthday'

const props = withDefaults(
  defineProps<{
    src: string
    title?: string
    showButton?: boolean
  }>(),
  {
    showButton: true,
  },
)

const { canAnimate } = useAppPreferences()

const audioRef = shallowRef<HTMLAudioElement | null>(null)
const isPlaying = ref(false)
const showNowPlayingPill = ref(false)

const isDiscSpinning = computed(() => isPlaying.value && canAnimate.value)

let fadeTimer: number | undefined
let pillHideTimer: number | undefined

const TARGET_VOLUME = 0.7

function clearFadeTimer() {
  if (fadeTimer !== undefined) {
    window.clearInterval(fadeTimer)
    fadeTimer = undefined
  }
}

function handleAudioStopped() {
  clearFadeTimer()
  isPlaying.value = false
}

function startFadeIn(audio: HTMLAudioElement) {
  clearFadeTimer()
  const step = 0.05
  fadeTimer = window.setInterval(() => {
    if (audio.paused) {
      clearFadeTimer()
      return
    }
    const next = Math.min(TARGET_VOLUME, audio.volume + step)
    audio.volume = next
    if (next >= TARGET_VOLUME) {
      clearFadeTimer()
    }
  }, 90)
}

function showTrackBriefly() {
  showNowPlayingPill.value = true
  window.clearTimeout(pillHideTimer)
  pillHideTimer = window.setTimeout(() => {
    showNowPlayingPill.value = false
  }, 6000)
}

async function tryPlay(options?: { showBlockedToast?: boolean }) {
  const audio = audioRef.value
  if (!audio) return false

  if (!audio.paused) {
    isPlaying.value = true
    return true
  }

  try {
    audio.volume = 0.05
    await audio.play()
    isPlaying.value = true
    startFadeIn(audio)
    showTrackBriefly()
    return true
  } catch (error) {
    clearFadeTimer()
    isPlaying.value = false
    if (options?.showBlockedToast) {
      const isMissing =
        Boolean(audio.error) ||
        (error instanceof DOMException && error.name === 'NotSupportedError')
      toast.info(
        isMissing
          ? 'Chưa phát được nhạc nền ♪'
          : BIRTHDAY_CONFIG.music.autoplayBlockedTitle,
        {
          description: isMissing
            ? BIRTHDAY_CONFIG.music.missingFileDescription
            : BIRTHDAY_CONFIG.music.autoplayBlockedDescription,
          duration: 4500,
        },
      )
    }
    return false
  }
}

function pauseMusic(silent = false) {
  clearFadeTimer()
  window.clearTimeout(pillHideTimer)
  showNowPlayingPill.value = false
  audioRef.value?.pause()
  isPlaying.value = false
  if (!silent) {
    toast('Đã tạm dừng nhạc nền', {
      description: 'Bấm lại nút đĩa nhạc bất cứ lúc nào em muốn nghe tiếp nhé ♪',
      duration: 2400,
    })
  }
}

async function toggleMusic() {
  const audio = audioRef.value
  if (!audio) return

  if (isPlaying.value) {
    pauseMusic(false)
    return
  }

  if (await tryPlay({ showBlockedToast: true })) {
    toast.success('Đang phát nhạc nền ♪', {
      description: props.title || BIRTHDAY_CONFIG.music.title,
      duration: 2600,
    })
  }
}

onBeforeUnmount(() => {
  clearFadeTimer()
  window.clearTimeout(pillHideTimer)
  audioRef.value?.pause()
})

defineExpose({
  tryPlay,
  pauseMusic,
  toggleMusic,
  isPlaying,
})
</script>

<template>
  <audio
    ref="audioRef"
    :src="src"
    loop
    preload="none"
    @play="isPlaying = true"
    @pause="handleAudioStopped"
    @error="handleAudioStopped"
  />

  <div
    v-if="showButton"
    class="fixed right-4 z-40 flex items-center gap-2 sm:right-6"
    style="bottom: calc(1rem + env(safe-area-inset-bottom))"
  >
    <!-- Nhãn tên bài hát nhỏ gọn (tự ẩn sau 6s để không che nội dung) -->
    <Transition name="scene-switch">
      <div
        v-if="isPlaying && showNowPlayingPill"
        class="bg-cream-50 border-border text-cocoa-900 hidden max-w-[230px] items-center gap-2 rounded-full border py-1.5 pr-1.5 pl-3.5 text-xs shadow-sm sm:flex"
      >
        <Music class="text-primary size-3.5 shrink-0" />
        <span class="truncate">{{ title || BIRTHDAY_CONFIG.music.title }}</span>
        <button
          type="button"
          aria-label="Ẩn tên bài hát"
          class="hover:bg-blush-100 text-cocoa-700 flex size-6 shrink-0 items-center justify-center rounded-full"
          @click="showNowPlayingPill = false"
        >
          <X class="size-3.5" />
        </button>
      </div>
    </Transition>

    <Tooltip>
      <TooltipTrigger as-child>
        <Button
          type="button"
          size="icon-lg"
          variant="outline"
          :aria-label="isPlaying ? 'Tắt nhạc nền' : 'Phát nhạc nền'"
          :aria-pressed="isPlaying"
          class="size-13 touch-manipulation rounded-full border-2 shadow-md transition-transform duration-150 active:scale-92 sm:size-14"
          :class="
            isPlaying
              ? 'bg-blush-200 border-blush-300 text-cocoa-900'
              : 'bg-surface-elevated border-border text-cocoa-700 hover:bg-blush-50'
          "
          @click="toggleMusic"
        >
          <Disc3
            v-if="isPlaying"
            class="disc-spin text-primary size-6 sm:size-7"
            :class="{ 'is-playing': isDiscSpinning }"
            :stroke-width="1.9"
          />
          <VolumeX
            v-else
            class="text-cocoa-700 size-5 sm:size-6"
            :stroke-width="1.9"
          />
        </Button>
      </TooltipTrigger>
      <TooltipContent
        side="left"
        class="border-blush-200 bg-cream-50 text-cocoa-900 rounded-full border px-3.5 py-1.5 text-xs font-medium shadow-sm"
      >
        {{
          isPlaying
            ? `Đang phát: ${title || BIRTHDAY_CONFIG.music.title}`
            : 'Bật nhạc nền lãng mạn ♪'
        }}
      </TooltipContent>
    </Tooltip>
  </div>
</template>
