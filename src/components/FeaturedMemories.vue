<script setup lang="ts">
import type { CarouselApi } from "@/components/ui/carousel";
import type { FeaturedMemory } from "@/config/birthday";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  ZoomIn,
} from "@lucide/vue";
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const props = defineProps<{
  memories: readonly FeaturedMemory[];
}>();

const isDesktop = ref(false);
const selectedIndex = ref<number | null>(null);
const carouselApi = shallowRef<CarouselApi>();
const currentSlide = ref(0);

const activeMemory = computed(() =>
  selectedIndex.value === null
    ? null
    : (props.memories[selectedIndex.value] ?? null),
);

let mediaQuery: MediaQueryList | null = null;

function handleMediaChange(event: MediaQueryListEvent | MediaQueryList) {
  isDesktop.value = event.matches;
}

function handleSlideSelect() {
  if (carouselApi.value) {
    currentSlide.value = carouselApi.value.selectedScrollSnap();
  }
}

function setCarouselApi(api: CarouselApi) {
  carouselApi.value?.off("select", handleSlideSelect);
  carouselApi.value = api;
  if (!api) return;
  currentSlide.value = api.selectedScrollSnap();
  api.on("select", handleSlideSelect);
}

function stepMemory(delta: number) {
  if (selectedIndex.value === null || !props.memories.length) return;
  const total = props.memories.length;
  selectedIndex.value = (selectedIndex.value + delta + total) % total;
}

onMounted(() => {
  mediaQuery = window.matchMedia("(min-width: 768px)");
  handleMediaChange(mediaQuery);
  mediaQuery.addEventListener("change", handleMediaChange);
});

onBeforeUnmount(() => {
  carouselApi.value?.off("select", handleSlideSelect);
  mediaQuery?.removeEventListener("change", handleMediaChange);
});
</script>

<template>
  <section class="w-full" aria-label="Những khoảnh khắc kỷ niệm nổi bật">
    <div class="mb-5 flex flex-col items-center gap-1.5 text-center sm:mb-8">
      <div
        class="text-cocoa-700 flex items-center gap-2 text-xs font-medium tracking-[0.16em] uppercase"
      >
        <span class="bg-blush-300 h-px w-6 sm:w-10" />
        <span>5 Khung Hình Dễ Gây Thương Nhớ</span>
        <span class="bg-blush-300 h-px w-6 sm:w-10" />
      </div>
      <p class="text-cocoa-700 text-[13px] leading-relaxed sm:text-sm">
        Chạm vào từng tấm ảnh để phóng to và đọc dòng lời chúc nha!!!
      </p>
    </div>

    <!-- DESKTOP: POLAROID VÒNG CUNG -->
    <div
      v-if="isDesktop"
      class="flex items-center justify-center gap-2 py-6 lg:gap-4"
    >
      <button
        v-for="(memory, index) in memories"
        :key="memory.id"
        type="button"
        class="group bg-cream-50 relative flex w-[138px] cursor-pointer touch-manipulation flex-col rounded-xl border border-white p-2 pb-4 text-left shadow-sm transition-transform duration-150 ease-out rotate-[var(--polaroid-tilt)] hover:z-10 hover:-translate-y-1 hover:scale-[1.02] hover:rotate-0 active:scale-98 focus-visible:ring-ring focus-visible:ring-3 focus-visible:outline-none lg:w-[172px] lg:p-2.5 lg:pb-5 xl:w-[198px]"
        :style="{
          marginTop: `${memory.arcOffset}px`,
          '--polaroid-tilt': `${memory.tilt}deg`,
        }"
        :aria-label="`Phóng to ảnh ${memory.title}`"
        @click="selectedIndex = index"
      >
        <span
          class="bg-cream-200 pointer-events-none absolute -top-2.5 left-1/2 z-10 h-4 w-11 -translate-x-1/2 rounded-xs border border-white"
        />

        <div
          class="bg-blush-100 relative aspect-[4/5] w-full overflow-hidden rounded-lg"
        >
          <img
            :src="memory.src"
            :alt="memory.title"
            loading="lazy"
            decoding="async"
            class="h-full w-full object-cover"
          />

          <div
            class="bg-cocoa-900/70 absolute inset-0 flex flex-col justify-end p-2.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          >
            <span
              class="text-cream-100 mb-0.5 flex items-center gap-1 text-[11px] font-medium"
            >
              <Calendar class="size-3" />
              {{ memory.date }}
            </span>
            <p class="line-clamp-3 text-[11px] leading-relaxed text-white">
              {{ memory.caption }}
            </p>
            <span
              class="text-cream-200 mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium"
            >
              <ZoomIn class="size-3" />
              Xem rõ hơn
            </span>
          </div>
        </div>

        <div
          class="mt-2.5 flex flex-col items-center gap-0.5 px-0.5 text-center"
        >
          <span
            class="font-display text-cocoa-900 line-clamp-1 text-base leading-tight font-bold lg:text-lg"
          >
            {{ memory.title }}
          </span>
          <span class="text-cocoa-700 text-[11px] tracking-wide">
            {{ memory.date }}
          </span>
        </div>
      </button>
    </div>

    <!-- MOBILE: CAROUSEL -->
    <div v-else class="mx-auto w-full max-w-[343px] px-1">
      <Carousel
        :opts="{ align: 'center', loop: true }"
        class="w-full"
        @init-api="setCarouselApi"
      >
        <CarouselContent class="-ml-3">
          <CarouselItem
            v-for="(memory, index) in memories"
            :key="memory.id"
            class="basis-[90%] pl-3"
          >
            <button
              type="button"
              class="bg-cream-50 relative flex w-full touch-manipulation flex-col rounded-2xl border border-white p-3 pb-4 text-left shadow-sm transition-transform duration-150 active:scale-[0.98]"
              :aria-label="`Phóng to ảnh ${memory.title}`"
              @click="selectedIndex = index"
            >
              <span
                class="bg-cream-200 pointer-events-none absolute -top-2 left-1/2 z-10 h-4 w-12 -translate-x-1/2 rounded-xs border border-white"
              />

              <div
                class="bg-blush-100 relative aspect-[4/5] w-full overflow-hidden rounded-xl"
              >
                <img
                  :src="memory.src"
                  :alt="memory.title"
                  loading="lazy"
                  decoding="async"
                  class="h-full w-full object-cover"
                />
                <Badge
                  variant="secondary"
                  class="text-cocoa-900 absolute right-2.5 bottom-2.5 gap-1 rounded-full border border-white bg-white px-2.5 py-0.5 text-[11px]"
                >
                  <ZoomIn class="size-3" />
                  Chạm để phóng to
                </Badge>
              </div>

              <div class="mt-3 flex flex-col items-center gap-0.5 text-center">
                <span
                  class="font-display text-cocoa-900 text-2xl leading-tight font-bold"
                >
                  {{ memory.title }}
                </span>
                <span class="text-cocoa-700 flex items-center gap-1 text-xs">
                  <Calendar class="size-3" />
                  {{ memory.date }}
                </span>
                <p
                  class="text-cocoa-700 mt-1 line-clamp-2 px-1 text-[13px] leading-relaxed"
                >
                  {{ memory.caption }}
                </p>
              </div>
            </button>
          </CarouselItem>
        </CarouselContent>

        <CarouselPrevious
          class="text-cocoa-900 hover:bg-blush-50 active:bg-blush-100 left-0 size-11 touch-manipulation border-white bg-white shadow-sm active:scale-92"
        />
        <CarouselNext
          class="text-cocoa-900 hover:bg-blush-50 active:bg-blush-100 right-0 size-11 touch-manipulation border-white bg-white shadow-sm active:scale-92"
        />
      </Carousel>

      <div class="mt-2 flex items-center justify-center gap-0.5">
        <button
          v-for="(memory, index) in memories"
          :key="`dot-${memory.id}`"
          type="button"
          class="flex size-11 touch-manipulation items-center justify-center rounded-full active:scale-90"
          :aria-label="`Chuyển tới ảnh ${index + 1}`"
          @click="carouselApi?.scrollTo(index)"
        >
          <span
            class="h-2 w-2 rounded-full transition-[transform,background-color] duration-200"
            :class="
              currentSlide === index
                ? 'bg-primary scale-x-250'
                : 'bg-blush-300 scale-x-100'
            "
          />
        </button>
      </div>
    </div>

    <!-- LIGHTBOX -->
    <Dialog
      :open="selectedIndex !== null"
      @update:open="
        (open) => {
          if (!open) selectedIndex = null;
        }
      "
    >
      <DialogContent
        v-if="activeMemory"
        class="bg-cream-50 max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-[440px] gap-3 overflow-y-auto overscroll-contain rounded-[1.75rem] border-white p-3.5 shadow-md sm:max-w-[520px] sm:gap-4 sm:p-5"
      >
        <div
          class="bg-blush-100 relative flex max-h-[56dvh] w-full items-center justify-center overflow-hidden rounded-2xl"
        >
          <img
            :src="activeMemory.src"
            :alt="activeMemory.title"
            decoding="async"
            class="max-h-[56dvh] w-full object-contain"
          />
          <Badge
            variant="secondary"
            class="bg-cream-50 text-cocoa-900 absolute top-3 left-3 gap-1.5 rounded-full border border-white px-3 py-1 text-xs shadow-xs"
          >
            <Calendar class="text-primary size-3.5" />
            {{ activeMemory.date }}
          </Badge>
        </div>

        <DialogHeader class="space-y-1.5 text-center">
          <DialogTitle
            class="font-display text-cocoa-900 text-3xl leading-tight font-bold sm:text-4xl"
          >
            {{ activeMemory.title }}
          </DialogTitle>
          <div
            class="text-cocoa-700 flex items-center justify-center gap-1.5 text-xs"
          >
            <MapPin class="text-primary size-3.5" />
            <span>{{ activeMemory.location }}</span>
          </div>
          <DialogDescription
            class="font-serif text-cocoa-900 mx-auto max-w-[42ch] pt-1 text-[1.05rem] leading-relaxed italic sm:text-lg"
          >
            “{{ activeMemory.caption }}”
          </DialogDescription>
        </DialogHeader>

        <div class="flex items-center justify-between pt-1">
          <Button
            type="button"
            variant="outline"
            class="border-blush-300 text-cocoa-900 hover:bg-blush-50 active:bg-blush-100 min-h-11 min-w-24 touch-manipulation rounded-full bg-white px-4 active:scale-95"
            @click="stepMemory(-1)"
          >
            <ChevronLeft class="size-4" />
            Trước
          </Button>
          <span
            class="text-cocoa-700 flex items-center gap-1 text-xs font-medium"
          >
            <Heart class="fill-primary text-primary size-3.5" />
            {{ (selectedIndex ?? 0) + 1 }} / {{ memories.length }}
          </span>
          <Button
            type="button"
            variant="outline"
            class="border-blush-300 text-cocoa-900 hover:bg-blush-50 active:bg-blush-100 min-h-11 min-w-24 touch-manipulation rounded-full bg-white px-4 active:scale-95"
            @click="stepMemory(1)"
          >
            Sau
            <ChevronRight class="size-4" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  </section>
</template>
