<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import type { OTPInputEmits, OTPInputProps } from 'vue-input-otp'
import { reactiveOmit } from '@vueuse/core'
import { cn } from 'cn'
import { useForwardPropsEmits } from 'reka-ui'
import { OTPInput } from 'vue-input-otp'

const props = defineProps<
  OTPInputProps & {
    class?: HTMLAttributes['class']
    modelValue?: string
  }
>()

const emits = defineEmits<
  OTPInputEmits & {
    (event: 'update:modelValue', value: string | undefined): void
  }
>()

const delegatedProps = reactiveOmit(props, 'class')

const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
  <OTPInput
    v-slot="slotProps"
    v-bind="forwarded"
    :container-class="cn('flex items-center gap-2 has-disabled:opacity-50', props.class)"
    data-slot="input-otp"
    class="disabled:cursor-not-allowed"
  >
    <slot v-bind="slotProps" />
  </OTPInput>
</template>
