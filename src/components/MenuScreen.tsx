import { tr } from '../i18n'
import { useEffect, useRef, useState } from 'react'
import portrait from '../assets/perfil/retrato.webp'
import { stats } from '../data/perfil'
import { links, profile, sections, type SectionId } from '../data/portfolio'
import { projects } from '../data/proyectos'
import { stops } from '../data/trayectoria'
import { whenCalm, type G } from '../scene/brush'
import { paintFrame, paintWord } from '../scene/gilt'
import { paintGold } from '../scene/menu'
import { paintTile } from '../scene/tiles'
import { Icon } from './Icon'

/** Lo que muestra el disco al señalar cada tarjeta. */
const counts: Record<SectionId, [number, string]> = {
  perfil: [stats.years, tr('Años programando', 'Years coding')],
  habilidades: [stats.tech, tr('Tecnologías', 'Technologies')],
  proyectos: [projects.length, tr('Proyectos', 'Projects')],
  trayectoria: [stops.length, tr('Hitos', 'Milestones')],
}

/**
 * La escena responde a la tarjeta señalada: la aguja del disco la apunta y el
 * hechizo de Megumin toma su color. Sin tarjeta, todo vuelve a su lugar.
 */
function aim(tile?: Element, id?: SectionId) {
  const scene = document.querySelector<HTMLElement>('.scene')!
  let turn = 0
  if (tile) {
    const from = scene.querySelector('.disc')!.getBoundingClientRect()
    const to = tile.getBoundingClientRect()
    const dx = to.left + to.width / 2 - from.left - from.width / 2
    const dy = to.top + to.height / 2 - from.top - from.height / 2
    turn = -Math.atan2(dx, dy)
  }
  scene.style.setProperty('--aim', `${turn}rad`)
  if (id) {
    scene.dataset.spell = id
    scene.style.setProperty('--spell', sections.find((s) => s.id === id)!.color)
  } else {
    delete scene.dataset.spell
    scene.style.removeProperty('--spell')
  }
}

/** Lienzo que ocupa a su contenedor y se repinta si cambia de tamaño. */
function Painted({ className, delay = 0, paint }: { className: string; delay?: number; paint: (g: G, w: number, h: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const draw = useRef(paint)
  useEffect(() => {
    const c = ref.current!
    let cancel = () => {}
    const run = () => {
      const { clientWidth: w, clientHeight: h } = c
      if (!w || !h) return
      const dpr = Math.min(devicePixelRatio || 1, 2)
      c.width = Math.round(w * dpr)
      c.height = Math.round(h * dpr)
      const g = c.getContext('2d')!
      g.scale(dpr, dpr)
      draw.current(g, w, h)
      c.dataset.ready = ''
    }
    // De a uno, para no trabar la portada mientras aparece.
    const observer = new ResizeObserver(() => {
      cancel()
      // Entrando directo al menú se pinta ya, detrás del telón quieto (whenCalm espera la mitad de lo pedido).
      cancel = whenCalm(run, delay * 2) ?? (() => {})
    })
    observer.observe(c)
    return () => {
      cancel()
      observer.disconnect()
    }
  }, [delay])
  return <canvas className={className} ref={ref} aria-hidden="true" />
}

type Props = { active: boolean; onBack: () => void; onSelect: (id: SectionId) => void }

export function MenuScreen({ active, onBack, onSelect }: Props) {
  const heading = useRef<HTMLHeadingElement>(null)
  const [shown, setShown] = useState<SectionId>()

  useEffect(() => {
    if (active) heading.current?.focus({ preventScroll: true })
  }, [active])

  const point = (id?: SectionId) => {
    const on = (e: { currentTarget: Element }) => {
      setShown(id)
      aim(e.currentTarget, id)
    }
    const off = () => {
      setShown(undefined)
      aim()
    }
    return { onPointerEnter: on, onPointerLeave: off, onFocus: on, onBlur: off }
  }
  /** Columnas 1 y 2, el hueco de Megumin, y 4 y 5. */
  const place = (i: number) => ({ ['--col' as string]: i < 2 ? i + 1 : i + 2, ['--i' as string]: i })

  return (
    <div className="menu">
      <header className="stats">
        <div className="who">
          <span className="portrait"><img src={portrait} alt="" /></span>
          <p><strong>{profile.firstName} {profile.lastName}</strong>{profile.role}</p>
        </div>
        <p className="count" key={shown ?? ''} aria-hidden="true">
          {shown && <><strong>{counts[shown][0]}</strong>{counts[shown][1]}</>}
        </p>
        <p className="free"><strong>{tr('Disponible', 'Available')}</strong>{profile.availability}</p>
      </header>

      <main className="panel">
        <h2 ref={heading} tabIndex={-1}>{tr('Menú', 'Menu')}<Painted className="word" paint={(g, w, h) => paintWord(g, tr('Menú', 'Menu'), w, h)} /></h2>
        <Painted className="gold" paint={paintGold} />
        {sections.map((s, i) => (
          <button type="button" key={s.id} className="tile" style={{ ...place(i) }} onClick={() => onSelect(s.id)} {...point(s.id)}>
            <Painted className="tile-art" delay={250 + i * 180} paint={(g, w, h) => paintTile(g, s.id, w, h)} />
            <Painted className="tile-brush" delay={900 + i * 120} paint={(g, w, h) => paintFrame(g, s.color, w, h, 12, i)} />
            <span className="tile-text">
              <span className="tile-label">{s.label}</span>
              <span className="tile-hint">{s.hint}</span>
            </span>
          </button>
        ))}
        {links.map((l, i) => (
          <a key={l.label} className="link" style={place(i)} title={l.hint} {...point()} href={l.href} download={l.download} {...(l.href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}>
            <Icon name={l.icon} />
            {l.label}
          </a>
        ))}
      </main>

      <button type="button" className="back" onClick={onBack}>
        <Icon name="arrow" />
        {tr('Inicio', 'Start')}
      </button>
    </div>
  )
}
