import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react'
import still from '../assets/megumin.webp'
import { skills, usedIn } from '../data/habilidades'
import { clamp, dab, rng } from '../scene/brush'
import { paintDial } from '../scene/dial'
import { Icon } from './Icon'
import { SidePanel } from './SidePanel'
import { TopBar, type PageProps } from './TopBar'
import { fit, usePainter } from './useCanvas'
import { useTall } from './useTall'

const ARC = 7
/** Centro del reloj, radio y largo total, en unidades --n. */
const WIDE = { x: 0, y: 71, R: 59 }
const TALL = { x: -50, y: 82, R: 74 }
const LENGTH = 212

/** Centro de cada medallón o placa. x desde el medio; y desde arriba. */
const place = (i: number, tall: boolean) => {
  if (i >= ARC) return tall ? { x: 0, y: 172 + (i - ARC) * 20 } : { x: i === ARC ? -29 : 29, y: 80.5 }
  // El ángulo recorre la media luna sin tocar las puntas.
  const a = ((16 + i * (148 / (ARC - 1))) * Math.PI) / 180
  return tall
    ? { x: TALL.x + Math.sin(a) * 54, y: TALL.y - Math.cos(a) * TALL.R * 0.9 }
    : { x: -Math.cos(a) * WIDE.R * 0.86, y: WIDE.y - Math.sin(a) * WIDE.R * 0.8 }
}

/** Áreas grabadas sobre el arco; `at`: en qué parte del recorrido, de 0 a 100. */
const ZONES = [
  { name: 'Frontend', at: 15.7 },
  { name: 'Backend', at: 61.5 },
  { name: '3D y videojuegos', at: 84.3 },
]

/** Giro de la aguja para señalar un grupo. Las placas están bajo el horizonte: se acuesta. */
const bearing = (i: number, tall: boolean) => {
  if (i >= ARC) return tall || i > ARC ? 180 : 0
  const p = place(i, tall), c = tall ? TALL : WIDE
  return (Math.atan2(c.y - p.y, c.x - p.x) * 180) / Math.PI + (tall ? -90 : 0)
}

/** Tinta que se corre desde la silueta y deja ver el collage. */
function Ink({ x, y, tall }: { x: number; y: number; tall: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return void (c.style.display = 'none')
    const { clientWidth: W, clientHeight: H } = c.parentElement!
    const u = parseFloat(getComputedStyle(c).fontSize) / 10
    const g = fit(c, W, H, 1)
    g.fillStyle = '#000'
    g.fillRect(0, 0, W, H)
    g.globalCompositeOperation = 'destination-out'
    const cx = W / 2 + x * u, cy = tall ? 62 + y * u : H / 2 + (y - 50) * u
    const far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, Math.min(H, innerHeight) - cy))
    const r = rng(9)
    const drops = Array.from({ length: 820 }, () => {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * far
      return { a, d, at: clamp((d / far) ** 0.7 * 0.8 + r() * 0.2) }
    }).sort((p, q) => p.at - q.at)
    let next = 0
    let raf = 0
    const start = performance.now() + 380
    const step = (now: number) => {
      const t = clamp((now - start) / 1000)
      for (; next < drops.length && drops[next].at <= t; next++) {
        const { a, d } = drops[next]
        dab(g, r, cx + Math.cos(a) * d, cy + Math.sin(a) * d, u * (12 + r() * 22), u * (5 + r() * 9), a + 1.4 + r() * 0.5, '#000', 1)
      }
      c.style.opacity = String(1 - clamp((t - 0.75) / 0.25))
      if (t < 1) raf = requestAnimationFrame(step)
      else c.style.display = 'none'
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
    // Solo al entrar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return <canvas className="ink" ref={ref} aria-hidden="true" />
}

export function SkillsPage(props: PageProps) {
  const tall = useTall()
  const dial = tall ? TALL : WIDE
  const [open, setOpen] = useState(-1)
  /** El grupo que señala la aguja: el último que se tocó o se señaló. */
  const [aim, setAim] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const view = useRef<HTMLDivElement>(null)
  const art = useRef<HTMLCanvasElement>(null)

  usePainter(root, (w, h, u) => {
    const H = tall ? Math.max(h, LENGTH * u + 62) : h
    const W = tall ? w : w * 1.45
    const top = tall ? 62 : h / 2 - 50 * u
    paintDial(fit(art.current!, W, H), W, H, w / 2 + dial.x * u, top + dial.y * u, dial.R * u, u, tall)
  }, tall)

  const go = (i: number) => {
    setOpen(i)
    setAim(i)
    if (!tall) return
    const el = view.current!
    const node = el.querySelectorAll<HTMLElement>('.skill')[i]
    requestAnimationFrame(() => el.scrollTo({ top: node.offsetTop - el.clientHeight * 0.3, behavior: 'smooth' }))
  }
  const s = skills[open]
  const uses = s ? usedIn(s) : []
  const y = (v: number) => (tall ? v : v - 50)

  return (
    <div
      className="stage dial"
      ref={root}
      data-open={s ? '' : undefined}
      style={{ ['--x' as string]: open < 0 ? undefined : place(open, tall).x, ['--length' as string]: LENGTH }}
    >
      <div className="stage-view" ref={view} onClick={(e) => !(e.target as Element).closest('button') && setOpen(-1)}>
        <div className="stage-track">
          <canvas className="stage-art" ref={art} aria-hidden="true" />
          <Ink key={String(tall)} x={tall ? -26 : 0} y={dial.y - 8} tall={tall} />
          <svg
            className="dial-lines"
            viewBox="-100 -100 200 200"
            style={{ ['--px' as string]: dial.x, ['--py' as string]: y(dial.y), ['--w' as string]: dial.R * 2 }}
            aria-hidden="true"
          >
            <g transform={tall ? 'rotate(90)' : undefined}>
              <path className="arc" d="M-100 0A100 100 0 0 1 100 0" pathLength={100} />
              <path className="flash" d="M-100 0A100 100 0 0 1 100 0" pathLength={100} />
              <g className="needle" style={{ rotate: `${bearing(aim, tall)}deg` }}>
                <path d="M12 0H-96" />
                <path className="needle-tip" d="M-96 0L-100 -1.4L-104 0L-100 1.4z" />
              </g>
              <path className="needle slow" d="M6 0H-96" />
            </g>
            {!tall && <path id="zones" d="M-107 0A107 107 0 0 1 107 0" />}
            {!tall && ZONES.map((z) => (
              <text key={z.name} className="zone" data-on={s?.kind === z.name || undefined}>
                <textPath href="#zones" startOffset={`${z.at}%`}>{z.name}</textPath>
              </text>
            ))}
          </svg>
          <img
            className="dial-figure"
            src={still}
            alt=""
            style={{ ['--px' as string]: tall ? -27 : 0, ['--py' as string]: y(dial.y + (tall ? 14 : 5)) }}
          />
          <ul>
            {skills.map((item, i) => {
              const p = place(i, tall)
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={i < ARC ? 'skill' : 'skill plate'}
                    aria-pressed={open === i}
                    style={{ ['--px' as string]: p.x, ['--py' as string]: y(p.y), ['--i' as string]: i } as CSSProperties}
                    onPointerEnter={() => setAim(i)}
                    onFocus={() => setAim(i)}
                    onClick={() => go(i)}
                  >
                    <span className="skill-disc"><Icon name={item.icon} /></span>
                    <span className="skill-text">
                      <span className="skill-name">{item.title}</span>
                      <span className="skill-tags">{item.tags.map((t) => <Fragment key={t}><span>{t.split(' / ').pop()}</span> </Fragment>)}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      <TopBar {...props} current="habilidades" subtitle="Lo que sé usar" />

      <SidePanel index={open} total={skills.length} noun="grupo" title={s?.title} kind={s?.kind} onGo={go} onClose={() => setOpen(-1)}>
        {s && (
          <>
            <ul className="skill-list">{s.tags.map((t) => <li key={t}>{t}</li>)}</ul>
            <p>{s.body}</p>
            {uses.length > 0 && (
              <div className="skill-uses">
                <p><span>Lo usé en</span>{uses.join(', ')}</p>
                <button type="button" className="to-project" onClick={() => props.onGo('proyectos')}>Ir a Proyectos <Icon name="next" /></button>
              </div>
            )}
          </>
        )}
      </SidePanel>
    </div>
  )
}
