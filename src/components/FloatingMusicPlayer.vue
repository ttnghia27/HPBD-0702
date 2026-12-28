<script setup lang="ts">
import { Disc3, VolumeX } from "@lucide/vue";
import { onBeforeUnmount, ref, shallowRef } from "vue";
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
    src: string;
    title?: string;
    showButton?: boolean;
  }>(),
  {
    showButton: true,
  },
);

const audioRef = shallowRef<HTMLAudioElement | null>(null);
const isPlaying = ref(false);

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
        Boolean(audio.error) ||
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

  if (await tryPlay({ showBlockedToast: true })) {
    toast.success("Đang phát nhạc nền ♪", {
      description: props.title || BIRTHDAY_CONFIG.music.title,
      duration: 2600,
    });
  }
}

onBeforeUnmount(() => audioRef.value?.pause());

defineExpose({
  tryPlay,
  toggleMusic,
  isPlaying,
});
</script>

<template>
  <audio
    ref="audioRef"
    :src="src"
    loop
    preload="none"
    @play="isPlaying = true"
    @pause="isPlaying = false"
    @error="isPlaying = false"
  />

  <div
    v-if="showButton"
    class="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6"
  >
    <Tooltip>
      <TooltipTrigger as-child>
        <Button
          type="button"
          size="icon-lg"
          variant="outline"
          :aria-label="isPlaying ? 'Tắt nhạc nền' : 'Phát nhạc nền'"
          :aria-pressed="isPlaying"
          class="size-13 touch-manipulation rounded-full border-2 border-white shadow-md transition-transform duration-150 active:scale-92 sm:size-14"
          :class="
            isPlaying
              ? 'bg-blush-200 text-cocoa-900'
              : 'bg-white text-cocoa-700 hover:bg-blush-50'
          "
          @click="toggleMusic"
        >
          <Disc3
            v-if="isPlaying"
            class="text-primary size-6 sm:size-7"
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
            : "Bật nhạc nền lãng mạn ♪"
        }}
      </TooltipContent>
    </Tooltip>
  </div>
</template>
