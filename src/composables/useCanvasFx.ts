import { useAppPreferences } from './useAppPreferences'

type ParticleShape = 'rect' | 'dot' | 'star'

interface PoolParticle {
  active: boolean
  shape: ParticleShape
  x: number
  y: number
  vx: number
  vy: number
  size: number
  angle: number
  spin: number
  gravity: number
  drag: number
  life: number
  maxLife: number
  color: string
}

const PASTEL_COLORS = [
  '#FFD6E0',
  '#F9B5C4',
  '#F28BA3',
  '#FFF6CC',
  '#FDE4A6',
  '#E87A96',
  '#FFFFFF',
] as const

const POOL_CAPACITY = 72
const SPARKLE_COOLDOWN_MS = 95

const pool: PoolParticle[] = Array.from({ length: POOL_CAPACITY }, () => ({
  active: false,
  shape: 'rect',
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  size: 6,
  angle: 0,
  spin: 0,
  gravity: 240,
  drag: 0.985,
  life: 0,
  maxLife: 1,
  color: '#FFD6E0',
}))

let canvasEl: HTMLCanvasElement | null = null
let ctx: CanvasRenderingContext2D | null = null
let width = 0
let height = 0
let rafId = 0
let lastTick = 0
let lastRender = 0
let lastSparkleAt = 0
let activeCount = 0

function isMobileViewport() {
  return typeof window !== 'undefined' && window.innerWidth < 768
}

function getMaxActiveParticles() {
  const { isBatterySaver } = useAppPreferences()
  const mobile = isMobileViewport()
  if (isBatterySaver.value) return mobile ? 18 : 34
  return mobile ? 34 : 68
}

function resizeCanvas() {
  if (!canvasEl) return
  const mobile = isMobileViewport()
  const maxDpr = mobile ? 1.5 : 2
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr)
  width = window.innerWidth
  height = window.innerHeight
  canvasEl.width = Math.max(1, Math.floor(width * dpr))
  canvasEl.height = Math.max(1, Math.floor(height * dpr))
  ctx = canvasEl.getContext('2d')
  if (ctx) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
}

function clearAllParticles() {
  for (let i = 0; i < pool.length; i += 1) {
    pool[i]!.active = false
  }
  activeCount = 0
  if (ctx) ctx.clearRect(0, 0, width, height)
}

function stopLoop() {
  if (rafId) {
    window.cancelAnimationFrame(rafId)
    rafId = 0
  }
  lastTick = 0
  lastRender = 0
}

function drawStar(c: CanvasRenderingContext2D, r: number) {
  c.beginPath()
  for (let i = 0; i < 4; i += 1) {
    const outerAngle = (i * Math.PI) / 2
    const innerAngle = outerAngle + Math.PI / 4
    const ox = Math.cos(outerAngle) * r
    const oy = Math.sin(outerAngle) * r
    const ix = Math.cos(innerAngle) * (r * 0.34)
    const iy = Math.sin(innerAngle) * (r * 0.34)
    if (i === 0) c.moveTo(ox, oy)
    else c.lineTo(ox, oy)
    c.lineTo(ix, iy)
  }
  c.closePath()
  c.fill()
}

function tick(now: number) {
  const { effectsEnabled, prefersReducedMotion, isPageVisible } = useAppPreferences()
  if (!ctx || !effectsEnabled.value || prefersReducedMotion.value || !isPageVisible.value) {
    stopLoop()
    if (!effectsEnabled.value || prefersReducedMotion.value) clearAllParticles()
    return
  }

  const minFrameMs = isMobileViewport() ? 33 : 16
  if (lastRender && now - lastRender < minFrameMs) {
    rafId = window.requestAnimationFrame(tick)
    return
  }
  lastRender = now

  const dt = lastTick ? Math.min((now - lastTick) / 1000, 0.05) : 0.016
  lastTick = now

  ctx.clearRect(0, 0, width, height)
  let alive = 0

  for (let i = 0; i < pool.length; i += 1) {
    const p = pool[i]!
    if (!p.active) continue

    p.life += dt
    if (p.life >= p.maxLife || p.y > height + 24) {
      p.active = false
      continue
    }

    p.vx *= p.drag
    p.vy = p.vy * p.drag + p.gravity * dt
    p.x += p.vx * dt
    p.y += p.vy * dt
    p.angle += p.spin * dt

    const progress = p.life / p.maxLife
    const alpha = progress > 0.72 ? (1 - progress) / 0.28 : 1
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha))
    ctx.fillStyle = p.color

    ctx.save()
    ctx.translate(p.x, p.y)
    ctx.rotate(p.angle)

    if (p.shape === 'rect') {
      ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6)
    } else if (p.shape === 'dot') {
      ctx.beginPath()
      ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2)
      ctx.fill()
    } else {
      drawStar(ctx, p.size * 0.65)
    }

    ctx.restore()
    alive += 1
  }

  ctx.globalAlpha = 1
  activeCount = alive

  if (alive > 0) {
    rafId = window.requestAnimationFrame(tick)
  } else {
    stopLoop()
  }
}

function ensureLoop() {
  if (!rafId && activeCount > 0 && ctx) {
    lastTick = 0
    lastRender = 0
    rafId = window.requestAnimationFrame(tick)
  }
}

function acquireParticle(): PoolParticle | null {
  const maxActive = getMaxActiveParticles()
  if (activeCount >= maxActive) return null
  for (let i = 0; i < pool.length; i += 1) {
    const p = pool[i]!
    if (!p.active) {
      p.active = true
      activeCount += 1
      return p
    }
  }
  return null
}

function randomColor() {
  return PASTEL_COLORS[Math.floor(Math.random() * PASTEL_COLORS.length)]!
}

function attachCanvas(el: HTMLCanvasElement | null) {
  canvasEl = el
  if (!el) {
    ctx = null
    stopLoop()
    clearAllParticles()
    return
  }
  resizeCanvas()
}

function handleVisibilityChange() {
  if (document.visibilityState === 'visible') {
    ensureLoop()
  } else {
    stopLoop()
  }
}

function burstConfetti(originXRatio = 0.5, originYRatio = 0.55, requestedCount?: number) {
  const { effectsEnabled, prefersReducedMotion, isPageVisible, isBatterySaver } =
    useAppPreferences()
  if (
    !ctx ||
    !effectsEnabled.value ||
    prefersReducedMotion.value ||
    !isPageVisible.value
  ) {
    return
  }

  const defaultCount = isMobileViewport()
    ? isBatterySaver.value
      ? 16
      : 30
    : isBatterySaver.value
      ? 28
      : 56
  const count = requestedCount ?? defaultCount
  const ox = width * originXRatio
  const oy = height * originYRatio

  for (let i = 0; i < count; i += 1) {
    const p = acquireParticle()
    if (!p) break

    const spread = -Math.PI / 2 + (Math.random() - 0.5) * 1.9
    const speed = 170 + Math.random() * 290
    p.shape = i % 3 === 0 ? 'dot' : i % 5 === 0 ? 'star' : 'rect'
    p.x = ox + (Math.random() - 0.5) * 26
    p.y = oy + (Math.random() - 0.5) * 14
    p.vx = Math.cos(spread) * speed
    p.vy = Math.sin(spread) * speed - 40
    p.size = 5 + Math.random() * 5
    p.angle = Math.random() * Math.PI * 2
    p.spin = (Math.random() - 0.5) * 8
    p.gravity = 320 + Math.random() * 140
    p.drag = 0.985
    p.life = 0
    p.maxLife = 1.2 + Math.random() * 0.9
    p.color = randomColor()
  }

  ensureLoop()
}

function sparkleAt(clientX: number, clientY: number) {
  const { effectsEnabled, prefersReducedMotion, isPageVisible, isBatterySaver } =
    useAppPreferences()
  if (
    !ctx ||
    !effectsEnabled.value ||
    prefersReducedMotion.value ||
    !isPageVisible.value ||
    isBatterySaver.value
  ) {
    return
  }

  const now = performance.now()
  if (now - lastSparkleAt < SPARKLE_COOLDOWN_MS) return
  lastSparkleAt = now

  const count = isMobileViewport() ? 4 : 6
  for (let i = 0; i < count; i += 1) {
    const p = acquireParticle()
    if (!p) break

    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5
    const speed = 42 + Math.random() * 68
    p.shape = i % 2 === 0 ? 'star' : 'dot'
    p.x = clientX
    p.y = clientY
    p.vx = Math.cos(angle) * speed
    p.vy = Math.sin(angle) * speed - 26
    p.size = 6 + Math.random() * 4
    p.angle = Math.random() * Math.PI
    p.spin = (Math.random() - 0.5) * 5
    p.gravity = 90
    p.drag = 0.95
    p.life = 0
    p.maxLife = 0.55 + Math.random() * 0.25
    p.color = randomColor()
  }

  ensureLoop()
}

export function useCanvasFx() {
  return {
    attachCanvas,
    resizeCanvas,
    handleVisibilityChange,
    clearAllParticles,
    stopLoop,
    burstConfetti,
    sparkleAt,
  }
}
