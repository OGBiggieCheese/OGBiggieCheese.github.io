import { useEffect, useRef } from 'react'
import { pick, rng } from '../scene/brush'
import type { SectionId } from '../data/portfolio'

type Mote = { x: number; y: number; z: number; s: number; a: number; spin: number; color: string; near: boolean }

/** Qué flota en cada sección. `vx, vy`: deriva, en altos de pantalla por segundo. */
const KINDS: Record<SectionId, { n: number; vx: number; vy: number; size: number; shape: 'square' | 'glow' | 'petal'; colors: string[]; near: string }> = {
  perfil: { n: 30, vx: 0.012, vy: 0.008, size: 4.6, shape: 'square', colors: ['#ffffff', '#e6ebfa', '#e9c06a'], near: '20,24,44' },
  habilidades: { n: 38, vx: 0.003, vy: -0.022, size: 4.8, shape: 'square', colors: ['#ffd98a', '#8aa4ff', '#ffffff'], near: '90,120,255' },
  proyectos: { n: 46, vx: 0.004, vy: -0.03, size: 3.4, shape: 'glow', colors: ['#dfe5ff', '#9fb0ff', '#ffe2a0'], near: '120,140,255' },
  trayectoria: { n: 26, vx: -0.03, vy: 0.028, size: 13, shape: 'petal', colors: ['#3346b4', '#5b6fdc', '#8d9cf0'], near: '60,80,190' },
}

/**
 * El aire de cada sección: motas en tres planos que siguen apenas al mouse.
 * También publica `--mx` y `--my` (de -1 a 1) en la página, para el paralaje de sus figuras.
 */
export function Air({ kind }: { kind: SectionId }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!
    const page = c.parentElement!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const k = KINDS[kind]
    const g = c.getContext('2d')!
    const r = rng(17)
    let W = 0, H = 0, raf = 0, last = performance.now()
    let tx = 0, ty = 0, mx = 0, my = 0
    const size = () => {
      W = c.width = innerWidth
      H = c.height = innerHeight
    }
    size()
    const small = W < 700
    const motes: Mote[] = Array.from({ length: small ? Math.round(k.n * 0.55) : k.n }, (_, i) => ({
      x: r(), y: r(), z: 0.25 + r() * 0.75, s: 0.6 + r() * 0.8, a: r() * 6.3, spin: (r() - 0.5) * 1.2, color: pick(r, k.colors),
      // Unas pocas van adelante de todo, grandes y fuera de foco.
      near: i < (small ? 1 : 4),
    }))
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const ease = Math.min(1, dt * 3.5)
      if (Math.abs(tx - mx) + Math.abs(ty - my) > 0.002) {
        mx += (tx - mx) * ease
        my += (ty - my) * ease
        page.style.setProperty('--mx', mx.toFixed(3))
        page.style.setProperty('--my', my.toFixed(3))
      }
      // En Trayectoria el aire también pasa de largo al avanzar.
      const s = parseFloat(page.style.getPropertyValue('--s')) || 0
      g.clearRect(0, 0, W, H)
      for (const m of motes) {
        const depth = m.near ? 1.7 : m.z
        m.x += (k.vx * depth * dt * H) / W + Math.sin(now / 2600 + m.a) * 0.00012
        m.y += k.vy * depth * dt
        m.a += m.spin * dt
        const span = (v: number) => (((v + 0.1) % 1.2) + 1.2) % 1.2 - 0.1
        const x = span(m.x - (s * depth * 0.5) / W) * W - mx * 26 * depth
        const y = span(m.y) * H - my * 16 * depth
        if (m.near) {
          const R = H * 0.05 * m.s
          const f = g.createRadialGradient(x, y, 0, x, y, R)
          f.addColorStop(0, `rgba(${k.near},.2)`)
          f.addColorStop(0.5, `rgba(${k.near},.11)`)
          f.addColorStop(1, `rgba(${k.near},0)`)
          g.globalAlpha = 1
          g.fillStyle = f
          g.fillRect(x - R, y - R, R * 2, R * 2)
          continue
        }
        const d = k.size * m.s * (0.5 + m.z * 0.7) * Math.max(0.75, H / 1000)
        g.save()
        g.translate(x, y)
        g.globalAlpha = (k.shape === 'petal' ? 0.75 : 0.6) * m.z * (0.75 + 0.25 * Math.sin(now / 900 + m.s * 40))
        g.fillStyle = m.color
        g.rotate(m.a)
        if (k.shape === 'square') g.fillRect(-d / 2, -d / 2, d, d)
        else if (k.shape === 'glow') {
          g.beginPath()
          g.arc(0, 0, d * 0.6, 0, 7)
          g.fill()
          g.globalAlpha *= 0.25
          g.beginPath()
          g.arc(0, 0, d * 2, 0, 7)
          g.fill()
        } else {
          // Pétalo que gira en el aire: se afina al ponerse de canto.
          g.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(now / 1500 + m.s * 30)))
          g.beginPath()
          g.moveTo(-d, 0)
          g.quadraticCurveTo(-d * 0.1, -d * 0.62, d, 0)
          g.quadraticCurveTo(-d * 0.1, d * 0.62, -d, 0)
          g.fill()
        }
        g.restore()
      }
    }
    raf = requestAnimationFrame(frame)
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      tx = (e.clientX / innerWidth) * 2 - 1
      ty = (e.clientY / innerHeight) * 2 - 1
    }
    addEventListener('pointermove', onMove)
    addEventListener('resize', size)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', onMove)
      removeEventListener('resize', size)
    }
  }, [kind])
  return <canvas className="air" ref={ref} aria-hidden="true" />
}
