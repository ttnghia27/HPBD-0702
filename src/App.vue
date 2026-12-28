<script setup lang="ts">
import { Gift, Heart, Sparkles, Star } from "@lucide/vue";
import { defineAsyncComponent, onBeforeUnmount, ref } from "vue";
import FloatingDecor from "@/components/FloatingDecor.vue";
import FloatingMusicPlayer from "@/components/FloatingMusicPlayer.vue";
import NetflixMarqueeBg from "@/components/NetflixMarqueeBg.vue";
import PasswordGate from "@/components/PasswordGate.vue";
import { Badge } from "@/components/ui/badge";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BIRTHDAY_CONFIG } from "@/config/birthday";

const FeaturedMemories = defineAsyncComponent(
  () => import("@/components/FeaturedMemories.vue"),
);
const ScrollingWish = defineAsyncComponent(
  () => import("@/components/ScrollingWish.vue"),
);

const isUnlocked = ref(false);
const musicPlayerRef = ref<InstanceType<typeof FloatingMusicPlayer> | null>(
  null,
);
let unlockAudioTimer: number | null = null;

function handleUnlockStart() {
  void musicPlayerRef.value?.tryPlay({ showBlockedToast: false });
}

async function handleUnlocked() {
  isUnlocked.value = true;

  // Nếu nhạc chưa phát được ngay lúc mở khóa thì thử lại 1 lần và nhắc nhẹ bằng Sonner
  if (unlockAudioTimer !== null) window.clearTimeout(unlockAudioTimer);
  unlockAudioTimer = window.setTimeout(() => {
    unlockAudioTimer = null;
    if (!musicPlayerRef.value?.isPlaying) {
      void musicPlayerRef.value?.tryPlay({ showBlockedToast: true });
    }
  }, 450);
}

onBeforeUnmount(() => {
  if (unlockAudioTimer !== null) {
    window.clearTimeout(unlockAudioTimer);
    unlockAudioTimer = null;
  }
});
</script>

<template>
  <TooltipProvider :delay-duration="220">
    <div class="relative min-h-dvh w-full overflow-x-clip">
      <!-- Thông báo Sonner ngọt ngào toàn ứng dụng -->
      <Toaster
        position="top-center"
        :rich-colors="false"
        :toast-options="{
          style: {
            background: 'rgba(255, 250, 245, 0.96)',
            border: '1px solid rgba(249, 181, 196, 0.72)',
            color: '#5C3A41',
            borderRadius: '1.15rem',
            boxShadow: '0 8px 20px -10px rgba(92, 58, 65, 0.2)',
          },
        }"
      />

      <!-- ===================== MÀN HÌNH KHÓA ĐẦU VÀO ===================== -->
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

      <!-- ===================== MÀN HÌNH CHÍNH ===================== -->
      <main
        v-else
        key="main-scene"
        class="relative min-h-dvh w-full pb-24 sm:pb-28"
      >
        <FloatingDecor density="rich" />

        <div
          class="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 pt-10 sm:gap-16 sm:px-6 sm:pt-14 lg:px-10 lg:pt-16"
        >
          <!-- Phần tiêu đề sinh nhật lãng mạn -->
          <header class="flex flex-col items-center gap-3 text-center sm:gap-4">
            <Badge
              variant="secondary"
              class="border-blush-300/65 bg-cream-50/94 text-cocoa-700 gap-1.5 rounded-full border px-4 py-1 text-xs font-medium tracking-wider"
            >
              <Gift class="text-primary size-3.5" />
              {{ BIRTHDAY_CONFIG.hero.badge }}
            </Badge>

            <h1
              class="font-display text-cocoa-900 max-w-[18ch] px-2 text-[2.7rem] leading-[1.15] font-bold sm:max-w-none sm:text-6xl lg:text-7xl"
            >
              {{ BIRTHDAY_CONFIG.hero.title }}
            </h1>

            <!-- Họa tiết đường kẻ mảnh + tim + sao -->
            <div class="flex items-center justify-center gap-3 py-0.5">
              <span
                class="via-blush-300 h-px w-14 bg-gradient-to-r from-transparent sm:w-24"
              />
              <Star class="fill-cream-300 text-cream-400 size-3.5" />
              <Heart class="fill-primary/80 text-primary size-4" />
              <Star class="fill-cream-300 text-cream-400 size-3.5" />
              <span
                class="via-blush-300 h-px w-14 bg-gradient-to-l from-transparent sm:w-24"
              />
            </div>

            <p
              class="font-serif text-cocoa-700 max-w-[46ch] text-lg leading-relaxed italic sm:text-xl"
            >
              {{ BIRTHDAY_CONFIG.hero.subtitle }}
            </p>
          </header>

          <!-- 5 tấm ảnh chính nổi bật (Polaroid arc trên desktop / Carousel trên điện thoại) -->
          <FeaturedMemories :memories="BIRTHDAY_CONFIG.featuredMemories" />

          <!-- Đoạn lời chúc chạy từ dưới lên kiểu credit phim -->
          <ScrollingWish
            :header="BIRTHDAY_CONFIG.wishHeader"
            :paragraphs="BIRTHDAY_CONFIG.wishParagraphs"
          />

          <!-- Dòng kết ngọt ngào -->
          <footer class="flex flex-col items-center gap-2 pt-2 text-center">
            <div class="text-cocoa-700/80 flex items-center gap-2 text-xs">
              <span
                >Làm bằng cả tấm lòng dành riêng cho
                {{ BIRTHDAY_CONFIG.recipientName }}</span
              >
            </div>
            <p class="font-display text-cocoa-900/75 text-xl">
              {{ BIRTHDAY_CONFIG.specialDate }}
            </p>
          </footer>
        </div>
      </main>

      <!-- Nút điều khiển nhạc cố định (chỉ hiện sau khi mở khóa; thẻ audio vẫn sẵn sàng để tự phát) -->
      <FloatingMusicPlayer
        ref="musicPlayerRef"
        :src="BIRTHDAY_CONFIG.music.src"
        :title="BIRTHDAY_CONFIG.music.title"
        :show-button="isUnlocked"
      />
    </div>
  </TooltipProvider>
</template>
