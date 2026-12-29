<script setup lang="ts">
import {
  Delete,
  Eye,
  EyeOff,
  Heart,
  HelpCircle,
  Lock,
  Moon,
  RotateCcw,
  Sparkles,
  Star,
  Sun,
} from '@lucide/vue'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { toast } from 'vue-sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { useAppPreferences } from '@/composables/useAppPreferences'
import { useCanvasFx } from '@/composables/useCanvasFx'
import { BIRTHDAY_CONFIG } from '@/config/birthday'

const emit = defineEmits<{
  (event: 'unlock-start'): void
  (event: 'unlocked'): void
}>()

const { isCandlelight, toggleCandlelight } = useAppPreferences()
const canvasFx = useCanvasFx()

const PASSCODE_LENGTH = BIRTHDAY_CONFIG.passcode.length
const OTP_GROUPS = [
  [0, 1],
  [2, 3],
  [4, 5, 6, 7],
] as const
const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const
const DIGIT_BTN_CLASS =
  'border-blush-200 hover:border-blush-400 hover:bg-blush-50 active:bg-blush-100 text-cocoa-900 bg-surface-elevated size-13 touch-manipulation rounded-full border text-lg font-semibold shadow-xs transition-transform duration-150 active:scale-92 sm:size-14 sm:text-xl'

const code = ref('')
const isMasked = ref(true)
const showHint = ref(false)
const isError = ref(false)
const isUnlocking = ref(false)

const isBusy = computed(() => isError.value || isUnlocking.value)
let timer: number | undefined

function verifyPasscode(value: string) {
  if (isBusy.value || value.length !== PASSCODE_LENGTH) return

  if (value === BIRTHDAY_CONFIG.passcode) {
    isUnlocking.value = true
    emit('unlock-start')
    canvasFx.burstConfetti(0.5, 0.54)
    toast.success(BIRTHDAY_CONFIG.gate.successToastTitle, {
      description: BIRTHDAY_CONFIG.gate.successToastDescription,
      duration: 3600,
    })
    timer = window.setTimeout(() => emit('unlocked'), 520)
    return
  }

  isError.value = true
  toast.error(BIRTHDAY_CONFIG.gate.wrongToastTitle, {
    description: BIRTHDAY_CONFIG.gate.wrongToastDescription,
    duration: 2800,
  })
  timer = window.setTimeout(() => {
    code.value = ''
    isError.value = false
  }, 800)
}

function appendDigit(digit: string) {
  if (isBusy.value || code.value.length >= PASSCODE_LENGTH) return
  code.value += digit
}

function removeLastDigit() {
  if (isBusy.value || !code.value.length) return
  code.value = code.value.slice(0, -1)
}

function clearDigits() {
  if (isBusy.value || !code.value.length) return
  code.value = ''
}

function handleModelUpdate(next: string | undefined) {
  if (isBusy.value) return
  code.value = (next ?? '').replace(/\D/g, '').slice(0, PASSCODE_LENGTH)
}

function isEditableTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  )
}

function handleGlobalKeydown(event: KeyboardEvent) {
  if (isBusy.value || event.ctrlKey || event.metaKey || event.altKey) return
  if (isEditableTarget(event.target)) return

  if (/^[0-9]$/.test(event.key)) {
    event.preventDefault()
    appendDigit(event.key)
  } else if (event.key === 'Backspace') {
    event.preventDefault()
    removeLastDigit()
  } else if (event.key === 'Delete' || event.key === 'Escape') {
    event.preventDefault()
    clearDigits()
  }
}

function handleGlobalPaste(event: ClipboardEvent) {
  if (isBusy.value || isEditableTarget(event.target)) return
  const digits = (event.clipboardData?.getData('text') ?? '')
    .replace(/\D/g, '')
    .slice(0, PASSCODE_LENGTH)
  if (!digits) return
  event.preventDefault()
  code.value = digits
}

watch(code, (value) => {
  if (value.length === PASSCODE_LENGTH) verifyPasscode(value)
})

onMounted(() => {
  window.addEventListener('keydown', handleGlobalKeydown)
  window.addEventListener('paste', handleGlobalPaste)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleGlobalKeydown)
  window.removeEventListener('paste', handleGlobalPaste)
  window.clearTimeout(timer)
})
</script>

<template>
  <section
    class="relative z-10 flex min-h-dvh w-full items-center justify-center px-3 py-5 sm:px-6 sm:py-10"
  >
    <!-- Nút chuyển chế độ Ánh nến ngay góc trên màn khóa -->
    <Button
      type="button"
      variant="outline"
      size="icon"
      :aria-label="isCandlelight ? 'Chuyển sang chế độ sáng pastel' : 'Chuyển sang chế độ Ánh nến'"
      :aria-pressed="isCandlelight"
      class="bg-cream-50 border-border text-cocoa-900 hover:bg-blush-50 fixed right-3 z-20 size-11 touch-manipulation rounded-full shadow-sm active:scale-95 sm:right-5"
      style="top: calc(0.75rem + env(safe-area-inset-top))"
      @click="toggleCandlelight"
    >
      <Sun v-if="isCandlelight" class="text-cream-400 size-5" />
      <Moon v-else class="text-cocoa-700 size-5" />
    </Button>

    <Card
      class="bg-cream-50 border-border relative w-full max-w-[351px] gap-4 rounded-[2rem] border px-3.5 py-5 shadow-md transition-transform duration-300 [contain:layout_style] sm:max-w-[430px] sm:gap-5 sm:px-7 sm:py-8"
      :class="{
        'animate-shake-gate ring-destructive/45 ring-3': isError,
        'scale-[1.03]': isUnlocking,
      }"
    >
      <CardHeader v-once class="items-center space-y-2.5 p-0 text-center">
        <Badge
          variant="secondary"
          class="border-blush-300 bg-cream-50 text-cocoa-700 gap-1.5 rounded-full border px-3.5 py-1 text-xs font-medium tracking-wide"
        >
          <Sparkles class="text-cream-400 size-3.5" />
          {{ BIRTHDAY_CONFIG.gate.badge }}
        </Badge>

        <div
          class="bg-blush-100 border-border mx-auto flex size-14 items-center justify-center rounded-full border-2 shadow-sm"
        >
          <Lock class="text-primary size-6" :stroke-width="2" />
        </div>

        <div class="flex w-full items-center justify-center gap-2.5 py-0.5">
          <span class="bg-blush-300/60 h-px w-12" />
          <Heart class="fill-primary/70 text-primary size-3.5" />
          <Star class="fill-cream-300 text-cream-400 size-3" />
          <Heart class="fill-primary/70 text-primary size-3.5" />
          <span class="bg-blush-300/60 h-px w-12" />
        </div>

        <CardDescription
          class="text-cocoa-700 mx-auto w-full max-w-[30ch] text-center text-[13px] leading-relaxed sm:text-sm"
        >
          {{ BIRTHDAY_CONFIG.gate.subtitle }}
        </CardDescription>
      </CardHeader>

      <CardContent class="flex flex-col items-center gap-3.5 p-0">
        <div class="flex w-full flex-col items-center gap-1">
          <InputOTP
            :model-value="code"
            :maxlength="PASSCODE_LENGTH"
            inputmode="numeric"
            autocomplete="one-time-code"
            aria-label="Nhập mật mã 8 số"
            class="max-w-full justify-center gap-0.5 sm:gap-1.5"
            @update:model-value="handleModelUpdate"
          >
            <template v-for="(group, groupIdx) in OTP_GROUPS" :key="groupIdx">
              <span
                v-if="groupIdx > 0"
                class="text-blush-400 px-0.5 text-xs font-bold select-none"
              >
                •
              </span>
              <InputOTPGroup class="gap-1">
                <InputOTPSlot
                  v-for="idx in group"
                  :key="idx"
                  :index="idx"
                  :masked="isMasked"
                  class="border-blush-300 h-10 w-[1.85rem] rounded-xl text-sm sm:w-[2.25rem] sm:text-base"
                />
              </InputOTPGroup>
            </template>
          </InputOTP>

          <div class="flex w-full items-center justify-between px-1">
            <span class="text-cocoa-700 text-xs font-medium">
              Đã nhập {{ code.length }}/{{ PASSCODE_LENGTH }} số
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              class="text-cocoa-700 hover:bg-blush-100 active:bg-blush-100 hover:text-cocoa-900 min-h-11 touch-manipulation rounded-full px-3 text-xs active:scale-95"
              @click="isMasked = !isMasked"
            >
              <Eye v-if="isMasked" class="size-3.5" />
              <EyeOff v-else class="size-3.5" />
              {{ isMasked ? 'Hiện số' : 'Ẩn số' }}
            </Button>
          </div>
        </div>

        <div
          class="grid w-full max-w-[272px] grid-cols-3 justify-items-center gap-2.5 sm:max-w-[292px] sm:gap-3"
          role="group"
          aria-label="Bàn phím số nhập mật mã"
        >
          <Button
            v-for="digit in DIGITS"
            :key="digit"
            type="button"
            variant="outline"
            :disabled="isBusy"
            :class="DIGIT_BTN_CLASS"
            @click="appendDigit(digit)"
          >
            {{ digit }}
          </Button>

          <Button
            type="button"
            variant="ghost"
            :disabled="isBusy || !code.length"
            aria-label="Xóa toàn bộ"
            class="border-cream-300 bg-cream-100 text-cocoa-700 hover:bg-cream-200 active:bg-cream-200 hover:text-cocoa-900 size-13 touch-manipulation rounded-full border transition-transform duration-150 active:scale-92 sm:size-14"
            @click="clearDigits"
          >
            <RotateCcw class="size-5" />
          </Button>

          <Button
            type="button"
            variant="outline"
            :disabled="isBusy"
            :class="DIGIT_BTN_CLASS"
            @click="appendDigit('0')"
          >
            0
          </Button>

          <Button
            type="button"
            variant="ghost"
            :disabled="isBusy || !code.length"
            aria-label="Xóa một số"
            class="border-blush-200 bg-blush-50 text-cocoa-700 hover:bg-blush-200 active:bg-blush-200 hover:text-cocoa-900 size-13 touch-manipulation rounded-full border transition-transform duration-150 active:scale-92 sm:size-14"
            @click="removeLastDigit"
          >
            <Delete class="size-5" />
          </Button>
        </div>

        <!-- Nút gợi ý mật khẩu (ẩn mặc định) -->
        <div class="flex w-full flex-col items-center gap-1.5 pt-0.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            class="text-cocoa-700 hover:bg-blush-100 hover:text-cocoa-900 min-h-11 touch-manipulation rounded-full px-3.5 text-xs"
            :aria-expanded="showHint"
            @click="showHint = !showHint"
          >
            <HelpCircle class="text-primary size-3.5" />
            {{ showHint ? 'Ẩn gợi ý' : 'Cần gợi ý?' }}
          </Button>

          <Transition name="scene-switch">
            <p
              v-if="showHint"
              class="bg-cream-100 border-border text-cocoa-700 rounded-2xl border px-3.5 py-2 text-center text-xs leading-relaxed"
              role="note"
            >
              {{ BIRTHDAY_CONFIG.gate.hint }}
            </p>
          </Transition>
        </div>
      </CardContent>
    </Card>
  </section>
</template>
