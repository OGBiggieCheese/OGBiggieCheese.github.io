import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react'
import { skills, usedIn } from '../data/habilidades'
import { clamp, dab, rng, TICK } from '../scene/brush'
import { paintDial, plateArt } from '../scene/dial'
import { DialSky, paintWheel, WHEEL } from '../scene/dialSky'
import { Air } from './Air'
import { Icon } from './Icon'
import { Shade } from './Shade'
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
    const start = performance.now() + 90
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
  const front = useRef<HTMLCanvasElement>(null)
  const wheel = useRef<HTMLCanvasElement>(null)
  const sky = useRef<HTMLCanvasElement>(null)
  const wind = useRef<DialSky>(null)

  usePainter(root, (w, h, u) => {
    const H = tall ? Math.max(h, LENGTH * u + 62) : h
    const W = tall ? w : w * 1.45
    const top = tall ? 62 : h / 2 - 50 * u
    root.current!.style.setProperty('--plate', `url(${plateArt()})`)
    const spec = { W, H, cx: w / 2 + dial.x * u, cy: top + dial.y * u, R: dial.R * u, u, tall }
    paintDial(fit(art.current!, W, H), fit(front.current!, W, H), W, H, spec.cx, spec.cy, spec.R, u, tall)
    const S = Math.round(spec.R * WHEEL * 2)
    paintWheel(fit(wheel.current!, S, S, 1), S)
    fit(sky.current!, W, H, 1)
    wind.current = new DialSky(spec)
  }, tall)

  // El viento y las estrellas.
  useEffect(() => {
    const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let last = performance.now()
    const frame = (now: number) => {
      if (!quiet) raf = requestAnimationFrame(frame)
      if (now - last < TICK && !quiet) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      // Al salir puede llegar un último cuadro con el lienzo ya quitado.
      const g = sky.current?.getContext('2d')
      if (g) wind.current?.draw(g, dt, now / 1000)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [])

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
          <canvas className="stage-art" ref={sky} aria-hidden="true" />
          <div className="wheel" style={{ ['--px' as string]: dial.x, ['--py' as string]: y(dial.y), ['--w' as string]: dial.R * WHEEL * 2 }}><canvas ref={wheel} aria-hidden="true" /></div>
          <canvas className="stage-art" ref={front} aria-hidden="true" />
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
          </svg>
          <Shade
            className="dial-figure"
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
                    data-aim={aim === i || undefined}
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

      <Air kind="habilidades" />
      <TopBar {...props} current="habilidades" subtitle="Lo que sé usar" />

      <SidePanel index={open} total={skills.length} noun="grupo" title={s?.title} kind={s?.kind} onGo={go} onClose={() => setOpen(-1)}>
        {s && (
          <>
            <ul className="skill-list">{s.tags.map((t) => <li key={t}>{t}</li>)}</ul>
            <p>{s.body}</p>
            {uses.length > 0 && (
              <div className="skill-uses">
                <p>Lo usé en</p>
                <ul>{uses.map((p) => <li key={p.id}><button type="button" onClick={() => props.onGo('proyectos', p.id)}>{p.title}</button></li>)}</ul>
              </div>
            )}
          </>
        )}
      </SidePanel>
    </div>
  )
}
