import { tr } from '../i18n'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { kinds, projects, type Project } from '../data/proyectos'
import { hallSky } from '../scene/hallSky'
import { paintHall, paintTree } from '../scene/vault'
import { Air } from './Air'
import { Relic } from './Relic'
import { Shade } from './Shade'
import { Shots } from './Shots'
import { SidePanel } from './SidePanel'
import { TopBar, type PageProps } from './TopBar'
import { fit, useLive, usePainter, type Live } from './useCanvas'
import { useTall } from './useTall'

/** Centro y tamaño de cada panel, en unidades --n. x desde el centro; y desde arriba (0 a 100 en horizontal). */
type Spot = { x: number; y: number; w: number; h: number }
const WIDE: Spot[] = [
  { x: -54, y: 38, w: 36, h: 30 },
  { x: 12, y: 27, w: 26, h: 18 },
  { x: 41, y: 30, w: 24, h: 16 },
  { x: 65, y: 51, w: 22, h: 15 },
  { x: -66, y: 73, w: 22, h: 14 },
  { x: -42, y: 74, w: 22, h: 14 },
  { x: -14, y: 25, w: 22, h: 15 },
  { x: -34, y: 29, w: 22, h: 15 },
  { x: 50, y: 74, w: 23, h: 15 },
  { x: -29, y: 52, w: 23, h: 15 },
  { x: -18, y: 75, w: 22, h: 14 },
  { x: 31, y: 55, w: 24, h: 15 },
  { x: 66, y: 30, w: 22, h: 14 },
]
const TALL: Spot[] = [
  { x: 0, y: 40, w: 78, h: 54 },
  { x: -24, y: 100, w: 44, h: 34 },
  { x: 25, y: 112, w: 42, h: 32 },
  { x: -25, y: 155, w: 42, h: 32 },
  { x: 25, y: 168, w: 42, h: 32 },
  { x: -25, y: 210, w: 42, h: 32 },
  { x: 25, y: 223, w: 42, h: 32 },
  { x: -25, y: 265, w: 42, h: 32 },
  { x: 25, y: 278, w: 42, h: 32 },
  { x: -25, y: 320, w: 42, h: 32 },
  { x: 25, y: 333, w: 42, h: 32 },
  { x: -25, y: 375, w: 42, h: 32 },
  { x: 25, y: 388, w: 42, h: 32 },
]
/** Dónde nace el árbol, y largo total del recorrido en vertical. */
const ROOT = { wide: 88, tall: 453 }
const LENGTH = 475
/** Cuándo terminó la entrada, en ms. */
const SETTLED = 2600

/** Lo que va entre **asteriscos** se ve en negrita. */
const bold = (text: string) => text.split('**').map((t, i) => (i % 2 ? <strong key={i}>{t}</strong> : t))

const count = (k: Project['kind']) => projects.filter((p) => p.kind === k).length
const summary = tr(
  `${count('Web')} webs, ${count('Herramienta')} herramientas y ${count('Videojuego')} videojuegos`,
  `${count('Web')} websites, ${count('Herramienta')} tools and ${count('Videojuego')} games`,
)

/** Siluetas irregulares, en fracciones del panel. */
const CUTS = [
  [[0.02, 0.3], [0.62, 0], [1, 0.16], [0.86, 0.86], [0.4, 1], [0.08, 0.9]],
  [[0, 0.22], [0.3, 0.1], [0.8, 0], [1, 0.38], [0.93, 0.92], [0.12, 1]],
  [[0, 0.06], [0.2, 0.2], [0.46, 0.08], [1, 0.02], [0.92, 0.9], [0.14, 1]],
  [[0.08, 0], [0.86, 0.08], [1, 0.6], [0.82, 1], [0.1, 0.9], [0, 0.4]],
]

/** Panel en relieve: yeso con canto dorado y una faceta azul. Encima, el objeto del proyecto. */
function Slab({ p, spot, cut }: { p: Project; spot: Spot; cut: number[][] }) {
  const W = 200
  const H = (W * spot.h) / spot.w
  const poly = (dx = 0, dy = 0, k = 1) =>
    cut.map(([x, y]) => `${((x - 0.5) * k + 0.5) * W + dx},${((y - 0.5) * k + 0.5) * H + dy}`).join(' ')
  const id = `slab-${p.id}`
  // La portada, si hay, es una franja inclinada.
  const pane = `M${W * 0.42} ${-H * 0.1}L${W * 1.02} ${-H * 0.1} ${W * 0.88} ${H * 1.1} ${W * 0.28} ${H * 1.1}z`
  return (
    <svg className="slab" viewBox={`-14 -14 ${W + 28} ${H + 28}`} aria-hidden="true">
      <clipPath id={id}><polygon points={poly()} /></clipPath>
      <clipPath id={`${id}-in`}><path d={pane} /></clipPath>
      <polygon points={poly(9, 10)} fill="#05060e" opacity=".7" />
      <polygon points={poly(-6, 5, 1.05)} fill="none" stroke="#c9a65a" strokeWidth="1" />
      <polygon points={poly(4, -4, 1.04)} fill="none" stroke="#d6dcf5" strokeWidth=".8" opacity=".7" />
      <g clipPath={`url(#${id})`}>
        <rect width={W} height={H} fill="url(#plaster)" />
        <path d={`M0 0H${W}V${H * 0.3}L${W * 0.5} ${H * 0.42} 0 ${H * 0.2}z`} fill="#27348f" />
        <path d={`M${W * 0.62} ${H}L${W} ${H * 0.48}V${H}z`} fill="#1c2668" />
        <path d={`M0 ${H * 0.62}Q${W * 0.3} ${H * 0.46} ${W * 0.5} ${H}H0z`} fill="#a9a496" opacity=".45" />
        {Array.from({ length: 15 }, (_, i) => (
          <path key={i} d={`M${(i / 14) * W} 0v${H * (i % 3 ? 0.1 : 0.2)}`} stroke="#0c1138" strokeWidth="1.500" />
        ))}
        {p.cover && (
          <g className="slab-art">
            <image href={p.cover} x={W * 0.24} width={W * 0.78} height={H} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id}-in)`} />
            <path d={pane} fill="none" stroke="#e9c06a" strokeWidth="2.500" />
          </g>
        )}
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={W * 0.74 + (i % 3) * 9} y={H * 0.72 + Math.floor(i / 3) * 9} width="5.500" height="5.500" fill="none" stroke="#e9c06a" strokeWidth="1.500" />
        ))}
        <rect width={W} height={H} fill="url(#sheen)" />
      </g>
      <polygon points={poly()} fill="none" stroke="url(#gilt)" strokeWidth="3" strokeLinejoin="round" />
      {/* El objeto va por afuera del recorte: rompe el marco. */}
      <Relic id={p.id} w={W} h={H} />
    </svg>
  )
}

export function ProjectsPage(props: PageProps) {
  const tall = useTall()
  const spots = tall ? TALL : WIDE
  const [open, setOpen] = useState(-1)
  const root = useRef<HTMLDivElement>(null)
  const view = useRef<HTMLDivElement>(null)
  const hall = useRef<HTMLCanvasElement>(null)
  const sky = useRef<HTMLCanvasElement>(null)
  const wind = useRef<Live>(null)
  const tree = useRef<HTMLCanvasElement>(null)

  usePainter(root, (w, h, u) => {
    const H = tall ? LENGTH * u + 62 : h
    // De más a la derecha: la escena se corre cuando se abre un panel.
    const W = tall ? w : w * 1.3
    const top = tall ? 62 : h / 2 - 50 * u
    const cx = w / 2
    const base = { x: cx, y: top + (tall ? ROOT.tall : ROOT.wide) * u }
    paintHall(fit(hall.current!, W, H, 1), W, H, cx, base.y - u * 3, u)
    fit(sky.current!, W, H, 1)
    wind.current = hallSky(W, H, cx, base.y - u * 3, u)
    const tips = spots.map((s) => ({ x: cx + (s.x - Math.sign(s.x) * s.w * 0.3) * u, y: top + (s.y + s.h * 0.1) * u }))
    paintTree(fit(tree.current!, w, H), base, top + (tall ? 60 : 40) * u, tips, u)
  }, tall)
  // El aire arranca cuando el árbol ya creció: la entrada queda sola.
  useLive(sky, wind, SETTLED)

  const go = (i: number) => {
    setOpen(i)
    if (!tall) return
    const el = view.current!
    const node = el.querySelectorAll<HTMLElement>('.vault-item')[i]
    // Se espera a que el recorrido se alargue para que el último pueda subir.
    requestAnimationFrame(() => el.scrollTo({ top: node.offsetTop - el.clientHeight * 0.3, behavior: 'smooth' }))
  }
  const p = projects[open]

  // Si vino a ver uno (#proyectos/cattus), se abre cuando el árbol ya creció.
  useEffect(() => {
    const i = projects.findIndex((x) => x.id === location.hash.split('/')[1])
    if (i < 0) return
    const id = setTimeout(() => go(i), 1500)
    return () => clearTimeout(id)
    // Solo al entrar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div
      className="stage vault"
      ref={root}
      data-open={p ? '' : undefined}
      style={{ ['--x' as string]: open < 0 ? undefined : spots[open].x, ['--length' as string]: LENGTH, ['--root' as string]: tall ? ROOT.tall : ROOT.wide - 50 }}
    >
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <linearGradient id="plaster" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fbf8f0" /><stop offset=".55" stopColor="#dcd7ca" /><stop offset="1" stopColor="#a9a598" /></linearGradient>
        <linearGradient id="gilt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff3cf" /><stop offset=".45" stopColor="#d2a650" /><stop offset=".7" stopColor="#f6dc9a" /><stop offset="1" stopColor="#8b6728" /></linearGradient>
        <linearGradient id="sheen" x1="0" y1="0" x2="1" y2=".7"><stop offset=".3" stopColor="#fff" stopOpacity="0" /><stop offset=".42" stopColor="#fff" stopOpacity=".28" /><stop offset=".44" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#0a0e2c" stopOpacity=".4" /></linearGradient>
      </svg>
      <div className="stage-view" ref={view} onClick={(e) => !(e.target as Element).closest('button') && setOpen(-1)}>
        <div className="stage-track">
          <canvas className="stage-art far" data-parallax="" ref={hall} aria-hidden="true" />
          <canvas className="stage-art far vault-air" data-parallax="" ref={sky} aria-hidden="true" />
          <canvas className="stage-art vault-tree" ref={tree} aria-hidden="true" />
          <Shade className="vault-figure" color wait={SETTLED} />
          <ul>
            {projects.map((item, i) => {
              const s = spots[i]
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className="vault-item"
                    aria-pressed={open === i}
                    style={{ ['--px' as string]: s.x, ['--py' as string]: tall ? s.y : s.y - 50, ['--w' as string]: s.w, ['--ph' as string]: s.h, ['--i' as string]: tall ? Math.min(i, 3) : i } as CSSProperties}
                    onClick={() => go(i)}
                  >
                    <span className="vault-float"><Slab p={item} spot={s} cut={CUTS[i % CUTS.length]} /></span>
                    <span className="vault-pill">{kinds[item.kind]}</span>
                    <span className="vault-name">{item.title}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      <Air kind="proyectos" />
      <TopBar {...props} current="proyectos" subtitle={summary} />

      <SidePanel index={open} total={projects.length} noun={tr('proyecto', 'project')} title={p?.title} kind={p && kinds[p.kind]} onGo={go} onClose={() => setOpen(-1)}>
        {p && (
          <>
            <p className="chapter-date">{p.role}</p>
            {p.shots && <Shots key={p.id} shots={p.shots} title={p.title} />}
            <p>{bold(p.body)}</p>
            {p.hard && <p>{bold(p.hard)}</p>}
            <ul className="tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
            {p.link && <a className="chapter-link" href={p.link.href} target="_blank" rel="noreferrer">{p.link.label}</a>}
          </>
        )}
      </SidePanel>
    </div>
  )
}
