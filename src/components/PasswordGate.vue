<script setup lang="ts">
import { Delete, Eye, EyeOff, Heart, Lock, RotateCcw, Sparkles, Star } from '@lucide/vue'
import confetti from 'canvas-confetti'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { toast } from 'vue-sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { BIRTHDAY_CONFIG } from '@/config/birthday'

const emit = defineEmits<{
  (event: 'unlock-start'): void
  (event: 'unlocked'): void
}>()

const code = ref('')
const isMasked = ref(true)
const isShaking = ref(false)
const isChecking = ref(false)
const isUnlocking = ref(false)
const errorFlash = ref(false)
const pendingTimers = new Set<number>()
let shakeRafId: number | null = null

const PASSCODE_LENGTH = BIRTHDAY_CONFIG.passcode.length

const numpadRows = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
] as const

const progressCount = computed(() => code.value.length)

function scheduleTimer(fn: () => void, ms: number) {
  const id = window.setTimeout(() => {
    pendingTimers.delete(id)
    fn()
  }, ms)
  pendingTimers.add(id)
}

function firePastelConfetti() {
  const palette = ['#FFD6E0', '#FFE5EC', '#F9B5C4', '#FFF6CC', '#FDE4A6', '#E87A96', '#FFFFFF']
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // Pháo hoa giấy trung tâm
  confetti({
    particleCount: reduceMotion ? 24 : 75,
    spread: 76,
    origin: { y: 0.56 },
    colors: palette,
    ticks: reduceMotion ? 110 : 210,
    gravity: 0.88,
    scalar: 1.02,
    disableForReducedMotion: true,
  })

  if (reduceMotion) return

  // Hai luồng pháo hoa pastel từ hai bên
  scheduleTimer(() => {
    confetti({
      particleCount: 40,
      angle: 60,
      spread: 56,
      origin: { x: 0.08, y: 0.65 },
      colors: palette,
      ticks: 190,
      disableForReducedMotion: true,
    })
    confetti({
      particleCount: 40,
      angle: 120,
      spread: 56,
      origin: { x: 0.92, y: 0.65 },
      colors: palette,
      ticks: 190,
      disableForReducedMotion: true,
    })
  }, 180)
}

function verifyPasscode(value: string) {
  if (isChecking.value || isUnlocking.value) return
  if (value.length !== PASSCODE_LENGTH) return

  isChecking.value = true

  if (value === BIRTHDAY_CONFIG.passcode) {
    isUnlocking.value = true
    errorFlash.value = false
    // Kích hoạt phát nhạc ngay trong thao tác nhập đúng mật mã để trình duyệt không chặn autoplay
    emit('unlock-start')
    firePastelConfetti()
    toast.success(BIRTHDAY_CONFIG.gate.successToastTitle, {
      description: BIRTHDAY_CONFIG.gate.successToastDescription,
      duration: 3800,
    })
    scheduleTimer(() => {
      emit('unlocked')
    }, 520)
    return
  }

  // Sai mật khẩu -> rung nhẹ Card + Sonner ngọt ngào + tự xóa sau 0.8s
  errorFlash.value = true
  isShaking.value = false
  if (shakeRafId !== null) window.cancelAnimationFrame(shakeRafId)
  shakeRafId = window.requestAnimationFrame(() => {
    shakeRafId = null
    isShaking.value = true
  })

  toast.error(BIRTHDAY_CONFIG.gate.wrongToastTitle, {
    description: BIRTHDAY_CONFIG.gate.wrongToastDescription,
    duration: 2800,
  })

  scheduleTimer(() => {
    code.value = ''
    errorFlash.value = false
    isShaking.value = false
    isChecking.value = false
  }, 800)
}

function appendDigit(digit: string) {
  if (isChecking.value || isUnlocking.value) return
  if (code.value.length >= PASSCODE_LENGTH) return
  code.value = `${code.value}${digit}`
}

function removeLastDigit() {
  if (isChecking.value || isUnlocking.value) return
  if (!code.value.length) return
  code.value = code.value.slice(0, -1)
}

function clearDigits() {
  if (isChecking.value || isUnlocking.value) return
  code.value = ''
}

function handleModelUpdate(next: string | undefined) {
  const digitsOnly = (next ?? '').replace(/\D/g, '').slice(0, PASSCODE_LENGTH)
  code.value = digitsOnly
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target.isContentEditable
  )
}

function handleGlobalKeydown(event: KeyboardEvent) {
  if (isChecking.value || isUnlocking.value) return
  if (event.ctrlKey || event.metaKey || event.altKey) return
  // Tránh nhập lặp đôi khi ô InputOTP đang được focus sẵn
  if (isEditableTarget(event.target)) return

  if (/^[0-9]$/.test(event.key)) {
    event.preventDefault()
    appendDigit(event.key)
    return
  }

  if (event.key === 'Backspace') {
    event.preventDefault()
    removeLastDigit()
    return
  }

  if (event.key === 'Delete' || event.key === 'Escape') {
    event.preventDefault()
    clearDigits()
    return
  }

  if (event.key === 'Enter' && code.value.length === PASSCODE_LENGTH) {
    event.preventDefault()
    verifyPasscode(code.value)
  }
}

function handleGlobalPaste(event: ClipboardEvent) {
  if (isChecking.value || isUnlocking.value) return
  if (isEditableTarget(event.target)) return
  const pasted = event.clipboardData?.getData('text') ?? ''
  const digitsOnly = pasted.replace(/\D/g, '').slice(0, PASSCODE_LENGTH)
  if (!digitsOnly) return
  event.preventDefault()
  code.value = digitsOnly
}

watch(code, (value) => {
  if (value.length === PASSCODE_LENGTH) {
    verifyPasscode(value)
  }
})

onMounted(() => {
  window.addEventListener('keydown', handleGlobalKeydown)
  window.addEventListener('paste', handleGlobalPaste)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleGlobalKeydown)
  window.removeEventListener('paste', handleGlobalPaste)
  for (const id of pendingTimers) {
    window.clearTimeout(id)
  }
  pendingTimers.clear()
  if (shakeRafId !== null) {
    window.cancelAnimationFrame(shakeRafId)
    shakeRafId = null
  }
})
</script>

<template>
  <section class="relative z-10 flex min-h-dvh w-full items-center justify-center px-3 py-5 sm:px-6 sm:py-10">
    <Card
      class="glass-card border-white/80 relative w-full max-w-[351px] gap-4 overflow-hidden rounded-[2rem] px-3.5 py-5 transition-[transform,opacity] duration-300 sm:max-w-[430px] sm:gap-5 sm:px-7 sm:py-8"
      :class="[
        isShaking ? 'animate-shake-gate' : '',
        errorFlash ? 'ring-destructive/45 ring-3' : '',
        isUnlocking ? 'scale-[1.03] opacity-95' : '',
      ]">
      <!-- Điểm nhấn ánh sáng vàng nhạt ở góc thẻ (radial gradient, không blur nặng) -->
      <div
        class="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(255,246,204,0.6)_0%,transparent_70%)]" />
      <div
        class="pointer-events-none absolute -bottom-16 -left-16 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(255,214,224,0.52)_0%,transparent_70%)]" />

      <CardHeader class="relative items-center space-y-2.5 p-0 text-center">
        <Badge variant="secondary"
          class="border-blush-300/60 bg-cream-50/90 text-cocoa-700 gap-1.5 rounded-full border px-3.5 py-1 text-xs font-medium tracking-wide">
          <Sparkles class="text-cream-400 size-3.5" />
          {{ BIRTHDAY_CONFIG.gate.badge }}
        </Badge>

        <!-- Biểu tượng ổ khóa trái tim -->
        <div
          class="from-blush-100 via-cream-50 to-cream-200 border-white/90 mx-auto flex size-14 items-center justify-center rounded-full border-2 bg-gradient-to-br shadow-sm">
          <Lock class="text-primary size-6" :stroke-width="2" />
        </div>

        <!-- Đường trang trí mảnh -->
        <div class="flex w-full items-center justify-center gap-2.5 py-0.5">
          <span class="via-blush-300/80 h-px w-12 bg-gradient-to-r from-transparent" />
          <Heart class="fill-primary/70 text-primary size-3.5" />
          <Star class="fill-cream-300 text-cream-400 size-3" />
          <Heart class="fill-primary/70 text-primary size-3.5" />
          <span class="via-blush-300/80 h-px w-12 bg-gradient-to-l from-transparent" />
        </div>

        <CardDescription class="text-cocoa-700 max-w-[300ch] text-[13px] leading-relaxed sm:text-sm">
          {{ BIRTHDAY_CONFIG.gate.subtitle }}
        </CardDescription>
      </CardHeader>

      <CardContent class="relative flex flex-col items-center gap-3.5 p-0">
        <!-- Ô nhập mật mã 8 số bằng InputOTP (vừa gọn trên mobile 375px) -->
        <div class="flex w-full flex-col items-center gap-1">
          <InputOTP :model-value="code" :maxlength="PASSCODE_LENGTH" inputmode="numeric" autocomplete="one-time-code"
            aria-label="Nhập mật mã 8 số" class="max-w-full justify-center gap-0.5 sm:gap-1.5"
            @update:model-value="handleModelUpdate">
            <InputOTPGroup class="gap-1">
              <InputOTPSlot v-for="idx in [0, 1]" :key="idx" :index="idx" :masked="isMasked"
                class="border-blush-300/70 bg-white/88 h-10 w-[1.85rem] rounded-xl text-sm sm:h-10 sm:w-[2.25rem] sm:text-base" />
            </InputOTPGroup>

            <span class="text-blush-400 px-0.5 text-xs font-bold select-none">•</span>

            <InputOTPGroup class="gap-1">
              <InputOTPSlot v-for="idx in [2, 3]" :key="idx" :index="idx" :masked="isMasked"
                class="border-blush-300/70 bg-white/88 h-10 w-[1.85rem] rounded-xl text-sm sm:h-10 sm:w-[2.25rem] sm:text-base" />
            </InputOTPGroup>

            <span class="text-blush-400 px-0.5 text-xs font-bold select-none">•</span>

            <InputOTPGroup class="gap-1">
              <InputOTPSlot v-for="idx in [4, 5, 6, 7]" :key="idx" :index="idx" :masked="isMasked"
                class="border-blush-300/70 bg-white/88 h-10 w-[1.85rem] rounded-xl text-sm sm:h-10 sm:w-[2.25rem] sm:text-base" />
            </InputOTPGroup>
          </InputOTP>

          <!-- Thanh trạng thái & nút ẩn/hiện số (vùng chạm tối thiểu 44px) -->
          <div class="flex w-full items-center justify-between px-1">
            <span class="text-cocoa-700/85 text-xs font-medium">
              Đã nhập {{ progressCount }}/{{ PASSCODE_LENGTH }} số
            </span>
            <Button type="button" variant="ghost" size="sm"
              class="text-cocoa-700 hover:bg-blush-100/70 active:bg-blush-100 hover:text-cocoa-900 min-h-11 touch-manipulation rounded-full px-3 text-xs active:scale-95"
              @click="isMasked = !isMasked">
              <Eye v-if="isMasked" class="size-3.5" />
              <EyeOff v-else class="size-3.5" />
              {{ isMasked ? 'Hiện số' : 'Ẩn số' }}
            </Button>
          </div>
        </div>

        <!-- Bàn phím số tròn (52-56px, không backdrop-blur lặp lại để cuộn/chạm mượt) -->
        <div class="grid w-full max-w-[272px] grid-cols-3 justify-items-center gap-2.5 sm:max-w-[292px] sm:gap-3"
          role="group" aria-label="Bàn phím số nhập mật mã">
          <template v-for="(row, rowIndex) in numpadRows" :key="rowIndex">
            <Button v-for="digit in row" :key="digit" type="button" variant="outline"
              :disabled="isChecking || isUnlocking"
              class="border-blush-200/90 hover:border-blush-400 hover:bg-blush-50 active:bg-blush-100 text-cocoa-900 size-13 touch-manipulation rounded-full border bg-white/92 text-lg font-semibold shadow-xs transition-transform duration-150 hover:-translate-y-0.5 active:scale-92 sm:size-14 sm:text-xl"
              @click="appendDigit(digit)">
              {{ digit }}
            </Button>
          </template>

          <!-- Nút xóa hết -->
          <Button type="button" variant="ghost" :disabled="isChecking || isUnlocking || !code.length"
            aria-label="Xóa toàn bộ"
            class="border-cream-300/80 bg-cream-50/90 text-cocoa-700 hover:bg-cream-200/85 active:bg-cream-200 hover:text-cocoa-900 size-13 touch-manipulation rounded-full border transition-transform duration-150 active:scale-92 sm:size-14"
            @click="clearDigits">
            <RotateCcw class="size-5" />
          </Button>

          <!-- Số 0 -->
          <Button type="button" variant="outline" :disabled="isChecking || isUnlocking"
            class="border-blush-200/90 hover:border-blush-400 hover:bg-blush-50 active:bg-blush-100 text-cocoa-900 size-13 touch-manipulation rounded-full border bg-white/92 text-lg font-semibold shadow-xs transition-transform duration-150 hover:-translate-y-0.5 active:scale-92 sm:size-14 sm:text-xl"
            @click="appendDigit('0')">
            0
          </Button>

          <!-- Nút xóa 1 ký tự -->
          <Button type="button" variant="ghost" :disabled="isChecking || isUnlocking || !code.length"
            aria-label="Xóa một số"
            class="border-blush-200/80 bg-blush-50/92 text-cocoa-700 hover:bg-blush-200/75 active:bg-blush-200 hover:text-cocoa-900 size-13 touch-manipulation rounded-full border transition-transform duration-150 active:scale-92 sm:size-14"
            @click="removeLastDigit">
            <Delete class="size-5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  </section>
</template>
