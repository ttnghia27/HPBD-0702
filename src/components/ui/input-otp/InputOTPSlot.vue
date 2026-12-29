<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { Heart } from '@lucide/vue'
import { reactiveOmit } from '@vueuse/core'
import { cn } from 'cn'
import { useForwardProps } from 'reka-ui'
import { computed } from 'vue'
import { useVueOTPContext } from 'vue-input-otp'

const props = defineProps<{
  index: number
  class?: HTMLAttributes['class']
  /** Nếu bật true, ký tự đã nhập sẽ hiện biểu tượng trái tim bí mật */
  masked?: boolean
}>()

const delegatedProps = reactiveOmit(props, 'class', 'masked')

const forwarded = useForwardProps(delegatedProps)

const context = useVueOTPContext()

const slot = computed(() => context?.value.slots[props.index])
</script>

<template>
  <div
    v-bind="forwarded"
    data-slot="input-otp-slot"
    :data-active="slot?.isActive"
    :class="
      cn(
        'data-[active=true]:border-ring data-[active=true]:ring-ring/45 data-[active=true]:aria-invalid:ring-destructive/20 aria-invalid:border-destructive border-input relative flex h-10 w-9 items-center justify-center rounded-xl border bg-surface-elevated text-base font-semibold text-foreground shadow-xs transition-[transform,border-color,background-color] duration-150 outline-none data-[active=true]:z-10 data-[active=true]:scale-105 data-[active=true]:ring-3',
        props.class,
      )
    "
  >
    <template v-if="slot?.char">
      <Heart
        v-if="props.masked"
        class="size-3.5 fill-primary text-primary transition-transform duration-200"
      />
      <span v-else class="leading-none">{{ slot.char }}</span>
    </template>
    <div
      v-if="slot?.hasFakeCaret"
      class="pointer-events-none absolute inset-0 flex items-center justify-center"
    >
      <div class="animate-caret-blink bg-primary h-4 w-0.5 rounded-full" />
    </div>
  </div>
</template>
