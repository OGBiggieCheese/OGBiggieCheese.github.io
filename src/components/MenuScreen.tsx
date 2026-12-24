import { useEffect, useRef, useState } from 'react'
import portrait from '../assets/perfil/retrato.webp'
import { stats } from '../data/perfil'
import { links, profile, sections, type Link, type SectionId } from '../data/portfolio'
import { projects } from '../data/proyectos'
import { stops } from '../data/trayectoria'
import { paintGold } from '../scene/menu'
import { Icon, Swirl } from './Icon'

type Section = (typeof sections)[number]
/** Lo que muestra el rosetón al señalar cada tarjeta. */
const counts: Record<SectionId, [number, string]> = {
  perfil: [stats.years, 'Años programando'],
  habilidades: [stats.tech, 'Tecnologías'],
  proyectos: [projects.length, 'Proyectos'],
  trayectoria: [stops.length, 'Hitos'],
}

/** La aguja del rosetón apunta a la tarjeta señalada; sin tarjeta, vuelve abajo. */
function aim(tile?: Element) {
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
}

type Props = { active: boolean; onBack: () => void; onSelect: (id: SectionId) => void }

function GoldBand() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!
    const draw = () => {
      const { clientWidth: w, clientHeight: h } = c
      if (!w || !h) return
      c.width = w
      c.height = h
      paintGold(c.getContext('2d')!, w, h)
    }
    const observer = new ResizeObserver(draw)
    observer.observe(c)
    return () => observer.disconnect()
  }, [])
  return <canvas className="gold" ref={ref} aria-hidden="true" />
}

export function MenuScreen({ active, onBack, onSelect }: Props) {
  const heading = useRef<HTMLHeadingElement>(null)
  const [hint, setHint] = useState('')
  const [shown, setShown] = useState<SectionId>('proyectos')

  useEffect(() => {
    if (active) heading.current?.focus({ preventScroll: true })
  }, [active])

  const point = (text: string, id: SectionId = 'proyectos') => {
    const on = (e: { currentTarget: Element }) => {
      setHint(text)
      setShown(id)
      aim(e.currentTarget)
    }
    const off = () => {
      setHint('')
      setShown('proyectos')
      aim()
    }
    return { onPointerEnter: on, onPointerLeave: off, onFocus: on, onBlur: off }
  }

  const sectionTile = (s: Section) => (
    <button
      type="button"
      key={s.id}
      className="tile big"
      onClick={() => onSelect(s.id)}
      {...point(s.hint, s.id)}
    >
      <Swirl className="tile-swirl" />
      <Icon name={s.icon} />
      <span className="tile-label">{s.label}</span>
    </button>
  )
  const linkTile = (l: Link) => (
    <a key={l.label} className="tile" {...point(l.hint)} href={l.href} download={l.download} {...(l.href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}>
      <Icon name={l.icon} />
      <span>{l.label}</span>
    </a>
  )

  return (
    <div className={active ? 'menu open' : 'menu'}>
      <header className="stats">
        <div className="who">
          <span className="portrait"><img src={portrait} alt="" /></span>
          <p><strong>{profile.firstName} {profile.lastName}</strong>{profile.role}</p>
        </div>
        <p className="count" key={shown}><strong>{counts[shown][0]}</strong>{counts[shown][1]}</p>
        <p className="free"><strong>Disponible</strong>{profile.availability.join(' · ')}</p>
      </header>

      <main className="panel">
        <h2 ref={heading} tabIndex={-1}>Menú</h2>
        <GoldBand />
        <div className="wing">
          {sections.slice(0, 2).map(sectionTile)}
          {links.slice(0, 2).map(linkTile)}
        </div>
        <div className="wing">
          {sections.slice(2).map(sectionTile)}
          {links.slice(2).map(linkTile)}
        </div>
        <p className="hint" role="status">
          {hint || 'Elegí a dónde entrar'}
        </p>
      </main>

      <button type="button" className="back" onClick={onBack}>
        <Icon name="arrow" />
        Inicio
      </button>
    </div>
  )
}
