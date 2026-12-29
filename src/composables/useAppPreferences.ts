import { computed, ref } from 'vue'

const STORAGE_KEYS = {
  candlelight: 'birthday:candlelight',
  effects: 'birthday:effects',
  batterySaver: 'birthday:battery-saver',
} as const

type NavigatorWithMemory = Navigator & {
  deviceMemory?: number
}

function readStoredBoolean(key: string): boolean | null {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === '1') return true
    if (raw === '0') return false
    return null
  } catch {
    return null
  }
}

function writeStoredBoolean(key: string, value: boolean) {
  try {
    window.localStorage.setItem(key, value ? '1' : '0')
  } catch {
    // Bỏ qua lỗi quota / chế độ riêng tư
  }
}

function detectLowEndDevice(): boolean {
  if (typeof navigator === 'undefined') return false
  const cores = navigator.hardwareConcurrency ?? 8
  const memory = (navigator as NavigatorWithMemory).deviceMemory ?? 8
  return cores <= 4 || memory <= 4
}

// Singleton reactive state dùng chung giữa toàn bộ component
const isCandlelight = ref(false)
const effectsEnabled = ref(true)
const isBatterySaver = ref(false)
const prefersReducedMotion = ref(false)
const isPageVisible = ref(true)

const canAnimate = computed(
  () => effectsEnabled.value && !prefersReducedMotion.value && isPageVisible.value,
)

let initialized = false
let mountCount = 0
let motionQuery: MediaQueryList | null = null

function syncThemeDom() {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.classList.toggle('candlelight', isCandlelight.value)
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) {
    meta.setAttribute('content', isCandlelight.value ? '#1E161A' : '#FFE5EC')
  }
}

function handleMotionChange(event: MediaQueryListEvent) {
  prefersReducedMotion.value = event.matches
}

function handleVisibilityChange() {
  isPageVisible.value = document.visibilityState === 'visible'
}

export function initAppPreferences() {
  mountCount += 1
  if (initialized || typeof window === 'undefined') {
    syncThemeDom()
    return cleanupAppPreferences
  }
  initialized = true

  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  prefersReducedMotion.value = motionQuery.matches
  isPageVisible.value = document.visibilityState === 'visible'

  const storedCandle = readStoredBoolean(STORAGE_KEYS.candlelight)
  const storedEffects = readStoredBoolean(STORAGE_KEYS.effects)
  const storedBattery = readStoredBoolean(STORAGE_KEYS.batterySaver)

  isCandlelight.value = storedCandle ?? false
  effectsEnabled.value = storedEffects ?? !prefersReducedMotion.value
  isBatterySaver.value = storedBattery ?? (prefersReducedMotion.value || detectLowEndDevice())

  syncThemeDom()
  motionQuery.addEventListener('change', handleMotionChange)
  document.addEventListener('visibilitychange', handleVisibilityChange)

  return cleanupAppPreferences
}

export function cleanupAppPreferences() {
  mountCount = Math.max(0, mountCount - 1)
  if (mountCount > 0 || !initialized) return

  motionQuery?.removeEventListener('change', handleMotionChange)
  motionQuery = null
  document.removeEventListener('visibilitychange', handleVisibilityChange)
  initialized = false
}

function toggleCandlelight() {
  isCandlelight.value = !isCandlelight.value
  writeStoredBoolean(STORAGE_KEYS.candlelight, isCandlelight.value)
  syncThemeDom()
}

function toggleEffects() {
  effectsEnabled.value = !effectsEnabled.value
  writeStoredBoolean(STORAGE_KEYS.effects, effectsEnabled.value)
}

function toggleBatterySaver() {
  isBatterySaver.value = !isBatterySaver.value
  writeStoredBoolean(STORAGE_KEYS.batterySaver, isBatterySaver.value)
}

export function useAppPreferences() {
  return {
    isCandlelight,
    effectsEnabled,
    isBatterySaver,
    prefersReducedMotion,
    isPageVisible,
    canAnimate,
    toggleCandlelight,
    toggleEffects,
    toggleBatterySaver,
    initAppPreferences,
    cleanupAppPreferences,
  }
}
