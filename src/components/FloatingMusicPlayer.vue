<script setup lang="ts">
import { Disc3, VolumeX } from "@lucide/vue";
import { onBeforeUnmount, onMounted, ref, shallowRef } from "vue";
import { toast } from "vue-sonner";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { BIRTHDAY_CONFIG } from "@/config/birthday";

const props = withDefaults(
  defineProps<{
    /** Đường dẫn file MP3 (mặc định "/music.mp3" đặt trong thư mục public/) */
    src: string;
    /** Tên hiển thị trên Tooltip */
    title?: string;
    /** Ẩn/hiện nút điều khiển nhạc nổi (vẫn giữ thẻ audio để tự phát khi mở khóa) */
    showButton?: boolean;
  }>(),
  {
    showButton: true,
  },
);

const audioRef = shallowRef<HTMLAudioElement | null>(null);
const isPlaying = ref(false);
const hasAudioError = ref(false);
const isTabHidden = ref(false);

function handleVisibilityChange() {
  isTabHidden.value = document.hidden;
}

onMounted(() => {
  isTabHidden.value = document.hidden;
  document.addEventListener("visibilitychange", handleVisibilityChange);
});

function handleAudioError() {
  hasAudioError.value = true;
  isPlaying.value = false;
}

function handleAudioPlay() {
  hasAudioError.value = false;
  isPlaying.value = true;
}

function handleAudioPause() {
  isPlaying.value = false;
}

/**
 * Cố gắng tự phát nhạc (được gọi khi người dùng mở khóa thành công).
 * Nếu trình duyệt chặn autoplay hoặc thiếu file, sẽ nhắc nhẹ bằng Sonner.
 */
async function tryPlay(options?: { showBlockedToast?: boolean }) {
  const audio = audioRef.value;
  if (!audio) return false;

  try {
    audio.volume = 0.7;
    await audio.play();
    isPlaying.value = true;
    return true;
  } catch (error) {
    isPlaying.value = false;
    if (options?.showBlockedToast) {
      const isMissing =
        hasAudioError.value ||
        (error instanceof DOMException && error.name === "NotSupportedError");
      toast.info(
        isMissing
          ? "Chưa phát được nhạc nền ♪"
          : BIRTHDAY_CONFIG.music.autoplayBlockedTitle,
        {
          description: isMissing
            ? BIRTHDAY_CONFIG.music.missingFileDescription
            : BIRTHDAY_CONFIG.music.autoplayBlockedDescription,
          duration: 4500,
        },
      );
    }
    return false;
  }
}

async function toggleMusic() {
  const audio = audioRef.value;
  if (!audio) return;

  if (isPlaying.value) {
    audio.pause();
    isPlaying.value = false;
    toast("Đã tạm dừng nhạc nền", {
      description:
        "Bấm lại nút đĩa nhạc bất cứ lúc nào em muốn nghe tiếp nhé ♪",
      duration: 2400,
    });
    return;
  }

  const ok = await tryPlay({ showBlockedToast: true });
  if (ok) {
    toast.success("Đang phát nhạc nền ♪", {
      description: props.title || BIRTHDAY_CONFIG.music.title,
      duration: 2600,
    });
  }
}

onBeforeUnmount(() => {
  document.removeEventListener("visibilitychange", handleVisibilityChange);
  if (audioRef.value) {
    audioRef.value.pause();
  }
});

defineExpose({
  tryPlay,
  toggleMusic,
  isPlaying,
});
</script>

<template>
  <!--
    preload="none": chỉ tải file MP3 khi bắt đầu phát, tránh cạnh tranh băng thông lúc mở trang
  -->
  <audio
    ref="audioRef"
    :src="props.src"
    loop
    preload="none"
    @play="handleAudioPlay"
    @pause="handleAudioPause"
    @error="handleAudioError"
  />

  <div
    v-if="props.showButton"
    class="fixed right-4 bottom-4 z-40 [contain:layout_style] sm:right-6 sm:bottom-6"
  >
    <Tooltip>
      <TooltipTrigger as-child>
        <div class="relative flex items-center justify-center">
          <!-- Giữ 1 vòng sóng duy nhất, dừng vẽ khi ẩn tab -->
          <span
            v-if="isPlaying"
            class="border-blush-400/70 bg-blush-200/25 animate-pulse-ring pointer-events-none absolute inset-0 rounded-full border-2 motion-reduce:animate-none"
            :style="{ animationPlayState: isTabHidden ? 'paused' : 'running' }"
            aria-hidden="true"
          />

          <Button
            type="button"
            size="icon-lg"
            variant="outline"
            :aria-label="isPlaying ? 'Tắt nhạc nền' : 'Phát nhạc nền'"
            :aria-pressed="isPlaying"
            class="border-white/90 relative size-13 touch-manipulation rounded-full border-2 shadow-md transition-transform duration-200 hover:scale-105 active:scale-92 sm:size-14"
            :class="
              isPlaying
                ? 'from-blush-200 via-cream-100 to-cream-200 text-cocoa-900 bg-gradient-to-br'
                : 'bg-white/92 text-cocoa-700 hover:bg-blush-50'
            "
            @click="toggleMusic"
          >
            <Disc3
              v-if="isPlaying"
              class="text-primary animate-spin-slow size-6 motion-reduce:animate-none sm:size-7"
              :style="{
                animationPlayState: isTabHidden ? 'paused' : 'running',
              }"
              :stroke-width="1.9"
            />
            <VolumeX
              v-else
              class="text-cocoa-700 size-5 sm:size-6"
              :stroke-width="1.9"
            />
          </Button>
        </div>
      </TooltipTrigger>
      <TooltipContent
        side="left"
        class="border-blush-200/80 bg-cream-50/96 text-cocoa-900 rounded-full border px-3.5 py-1.5 text-xs font-medium shadow-sm"
      >
        {{
          isPlaying
            ? `Đang phát: ${props.title || BIRTHDAY_CONFIG.music.title}`
            : "Bật nhạc nền lãng mạn ♪"
        }}
      </TooltipContent>
    </Tooltip>
  </div>
</template>
