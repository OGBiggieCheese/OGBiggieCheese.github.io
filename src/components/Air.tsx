import { useEffect, useRef } from 'react'
import { pick, rng, TICK } from '../scene/brush'
import type { SectionId } from '../data/portfolio'

type Mote = { x: number; y: number; z: number; s: number; a: number; spin: number; color: string }

/** Qué vuela en cada sección, y solo si sale de algo que está dibujado ahí: los trazos de la bóveda y los pétalos de la flor.
 *  `vx, vy`: deriva, en altos de pantalla por segundo. */
const KINDS: Partial<Record<SectionId, { n: number; vx: number; vy: number; size: number; shape: 'dash' | 'petal'; colors: string[] }>> = {
  proyectos: { n: 26, vx: 0.022, vy: 0, size: 9, shape: 'dash', colors: ['#3f50c0', '#5b6fdc', '#c8a04a'] },
  trayectoria: { n: 26, vx: -0.03, vy: 0.028, size: 13, shape: 'petal', colors: ['#3346b4', '#5b6fdc', '#8d9cf0'] },
}

/**
 * El aire de cada sección: figuras a distintas distancias que siguen apenas al mouse.
 * También publica `--mx` y `--my` (de -1 a 1) en lo que tenga `data-parallax`.
 */
export function Air({ kind }: { kind: SectionId }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!
    const page = c.parentElement!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const k = KINDS[kind] ?? { n: 0, vx: 0, vy: 0, size: 0, shape: 'dash' as const, colors: ['#fff'] }
    const g = c.getContext('2d')!
    const r = rng(17)
    let W = 0, H = 0, raf = 0, last = performance.now()
    let tx = 0, ty = 0, mx = 0, my = 0
    const size = () => {
      if (!k.n) return
      W = c.width = innerWidth
      H = c.height = innerHeight
    }
    size()
    const small = W < 700
    const motes: Mote[] = Array.from({ length: small ? Math.round(k.n * 0.55) : k.n }, () => ({
      x: r(), y: r(), z: 0.25 + r() * 0.75, s: 0.6 + r() * 0.8, a: r() * 6.3, spin: (r() - 0.5) * 1.2, color: pick(r, k.colors),
    }))
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (now - last < TICK) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const ease = Math.min(1, dt * 3.5)
      if (Math.abs(tx - mx) + Math.abs(ty - my) > 0.002) {
        mx += (tx - mx) * ease
        my += (ty - my) * ease
        // Solo en las figuras que se corren: ponerlo en la página recalculaba todos los estilos.
        for (const el of page.querySelectorAll<HTMLElement>('[data-parallax]')) {
          el.style.setProperty('--mx', mx.toFixed(3))
          el.style.setProperty('--my', my.toFixed(3))
        }
      }
      if (!motes.length) return
      // En Trayectoria el aire también pasa de largo al avanzar.
      const s = parseFloat(page.style.getPropertyValue('--s')) || 0
      g.clearRect(0, 0, W, H)
      for (const m of motes) {
        const depth = m.z
        m.x += (k.vx * depth * dt * H) / W + Math.sin(now / 2600 + m.a) * 0.00012
        m.y += k.vy * depth * dt
        m.a += m.spin * dt
        const span = (v: number) => (((v + 0.1) % 1.2) + 1.2) % 1.2 - 0.1
        const x = span(m.x - (s * depth * 0.5) / W) * W - mx * 26 * depth
        const y = span(m.y) * H - my * 16 * depth
        const d = k.size * m.s * (0.5 + m.z * 0.7) * Math.max(0.75, H / 1000)
        g.save()
        g.translate(x, y)
        g.globalAlpha = (k.shape === 'petal' ? 0.75 : 0.6) * m.z * (0.75 + 0.25 * Math.sin(now / 900 + m.s * 40))
        g.fillStyle = m.color
        if (k.shape === 'dash') g.fillRect(-d, -d * 0.09, d * 2, d * 0.18)
        else {
          g.rotate(m.a)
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
