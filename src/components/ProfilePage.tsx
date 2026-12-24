import { useEffect, useRef, useState } from 'react'
import portrait from '../assets/perfil/retrato.webp'
import { about, awards, featured, places, stats, type Note } from '../data/perfil'
import { links, profile } from '../data/portfolio'
import { CityMap } from './CityMap'
import { Icon } from './Icon'
import { TopBar, type PageProps } from './TopBar'
import { useTall } from './useTall'

const EMAIL = links.find((l) => l.icon === 'mail')!.href.replace('mailto:', '')

/** Número que sube desde cero al entrar. */
function Count({ to }: { to: number }) {
  const [n, setN] = useState(() => (matchMedia('(prefers-reduced-motion: reduce)').matches ? to : 0))
  useEffect(() => {
    if (n === to) return
    let raf = 0
    const start = performance.now() + 900
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 900))
      setN(Math.round(to * (1 - (1 - t) ** 3)))
      if (t < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
    // Solo al entrar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to])
  return <>{n}</>
}

/** Adornos de la tarjeta. Coordenadas en píxeles de una pantalla de 1920. */
function CardArt() {
  return (
    <svg className="card-art" viewBox="0 200 700 730" aria-hidden="true">
      <defs>
        <linearGradient id="slab" x1="0" x2="1"><stop offset="0" stopColor="#1b1b20" /><stop offset="1" stopColor="#0c0c11" /></linearGradient>
        <linearGradient id="moon" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8f949e" /><stop offset="1" stopColor="#2d3038" /></linearGradient>
        <pattern id="steps" width="26" height="15" patternUnits="userSpaceOnUse" patternTransform="skewY(29)">
          <path d="M0 14.500h26" stroke="#000" strokeWidth="2.500" /><path d="M0 1h26" stroke="#5a4a42" strokeWidth=".8" />
        </pattern>
      </defs>
      <path d="M-60 560L139 470V690L330 775 139 912-60 800z" fill="#17171c" opacity=".94" />
      <path d="M80 324L268 218 456 324 268 430z" fill="#0d0e14" opacity=".55" stroke="#8d8a80" strokeWidth="1" />
      <circle cx="265" cy="304" r="45" fill="#3a372f" />
      <path d="M140 298H498L604 404 498 470H140z" fill="url(#slab)" opacity=".95" />
      <path d="M140 465H308V640L655 838V878H640L190 700H140z" fill="url(#slab)" opacity=".96" />
      <path d="M200 640L308 640 655 838V872z" fill="#241c1b" />
      <path d="M200 640L308 640 655 838V872z" fill="url(#steps)" opacity=".8" />
      <circle cx="252" cy="822" r="46" fill="url(#moon)" />
      <g stroke="#45464e" strokeWidth="2.500" fill="none">
        <path d="M100 452h38M97 462h44M103 470v212M111 470v212M119 470v212M127 470v212M135 470v212M97 686h44" />
        <path d="M118 452c2-30-14-44-16-66M104 420c-10-2-16-8-18-18M110 436c10-4 14-10 16-20" />
      </g>
      <g fill="#55565f"><circle cx="101" cy="404" r="6" /><circle cx="91" cy="410" r="7" /><circle cx="111" cy="410" r="7" /><circle cx="96" cy="421" r="6" /><circle cx="107" cy="421" r="6" /></g>
      <g className="gold-lines" stroke="#c9a65a" strokeWidth="1.500" fill="none">
        <path d="M139 262V798" /><path d="M115 297H374" /><path d="M370 833H680" /><path d="M655 570V895" opacity=".6" />
        <path d="M133 287a7 7 0 1 1 0-1" />
      </g>
      <g fill="#c9a65a">
        <path d="M146 272h32v4h-32zM178 276h32v5h-32zM146 282h30v4h-30zM176 288h34v4h-34zM210 281h30v5h-30z" opacity=".8" />
        <rect x="129" y="298" width="11" height="11" /><rect x="403" y="458" width="8" height="8" /><rect x="519" y="524" width="8" height="8" />
      </g>
      <g fill="#0b0b10">
        <rect x="424" y="477" width="19" height="19" /><rect x="539" y="544" width="19" height="19" />
        <rect x="481" y="856" width="214" height="5" /><rect x="563" y="861" width="112" height="13" /><rect x="551" y="874" width="14" height="14" />
      </g>
      <g fill="none" stroke="#c9a65a" strokeWidth="2.500"><rect x="154" y="805" width="12" height="12" /><rect x="141" y="818" width="12" height="12" /></g>
    </svg>
  )
}

export function ProfilePage(props: PageProps) {
  const tall = useTall()
  const [note, openNote] = useState<Note>(about)
  const file = useRef<HTMLElement>(null)
  const [copied, setCopied] = useState('')

  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(''), 1800)
    return () => clearTimeout(id)
  }, [copied])

  const setNote = (n: Note) => {
    openNote(n)
    // En el celular el expediente está más abajo que lo que se tocó.
    if (tall) requestAnimationFrame(() => file.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }))
  }

  const copy = () =>
    navigator.clipboard.writeText(EMAIL).then(
      () => setCopied('¡Correo copiado!'),
      () => setCopied('No se pudo copiar'),
    )

  return (
    <div className="profile">
      <CityMap tall={tall} selected={note.id} onSelect={(id) => setNote(places.find((p) => p.id === id)!)} />

      <TopBar {...props} current="perfil" subtitle={`Tarjeta de presentación de ${profile.firstName}`} />

      <section className="card" aria-label="Tarjeta de presentación">
        <CardArt />
        <button type="button" className="card-photo" onClick={() => setNote(about)} aria-label="Ver Sobre mí">
          <img src={portrait} alt={`${profile.firstName} con un sombrero de bruja`} />
        </button>
        <span className="card-badge"><b>{stats.years}</b>años</span>
        <p className="card-name">{profile.firstName} {profile.lastName}</p>
        <p className="card-ribbon">{profile.role}</p>
        <button type="button" className="card-mail" onClick={copy} title="Copiar el correo">{copied || EMAIL}<Icon name="copy" /></button>

        <dl className="card-top"><dt>Podios en jams</dt><dd><Count to={stats.gold + stats.silver} /></dd></dl>
        <dl className="card-big">
          <div><dd><Count to={stats.projects} /></dd><dt>proyectos</dt></div>
          <div><dd><Count to={stats.tech} /></dd><dt>tecnologías</dt></div>
        </dl>
        <dl className="card-low">
          <div><dt>Proyectos web</dt><dd><Count to={stats.web} /></dd></div>
          <div><dt>Videojuegos</dt><dd><Count to={stats.games} /></dd></div>
        </dl>

        {featured.map((p, i) => (
          <button
            type="button"
            key={p.id}
            className={`card-project step-${i}${p.emblem ? ' emblem' : ''}`}
            style={{ background: p.emblem }}
            aria-pressed={note.id === p.id}
            aria-label={`Proyecto ${p.title}`}
            onClick={() => setNote(p)}
          >
            <img src={p.cover} alt="" />
            <span>{p.title}</span>
          </button>
        ))}
      </section>

      <aside className="file" ref={file} aria-live="polite">
        <button type="button" className="medals" onClick={() => setNote(awards)} aria-label="Ver los premios en game jams" aria-pressed={note.id === awards.id}>
          <span className="medal first"><Icon name="medal" />{stats.gold}</span>
          <span className="medal second"><Icon name="medal" />{stats.silver}</span>
        </button>
        <div className="file-page" key={note.id}>
          <header>
            <h2>{note.title}</h2>
            <p className="file-kicker">{note.kicker}</p>
          </header>
          {note.body && <p>{note.body}</p>}
          {note.list && <ul className="file-list">{note.list.map((l) => <li key={l.title}><b>{l.title}</b>{l.detail}</li>)}</ul>}
          {note.tags && <ul className="tags">{note.tags.map((t) => <li key={t}>{t}</li>)}</ul>}
          {(note.link || note.id !== about.id) && (
            <p className="file-foot">
              {note.link && <a href={note.link.href} target="_blank" rel="noreferrer">{note.link.label}</a>}
              {note.id !== about.id && <button type="button" onClick={() => setNote(about)}>Volver a Sobre mí</button>}
            </p>
          )}
        </div>
      </aside>

      <nav className="round-links" aria-label="Contacto">
        {links.map((l) => (
          <a key={l.label} href={l.href} download={l.download} title={l.label} aria-label={l.label} {...(l.href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}>
            <Icon name={l.icon} />
          </a>
        ))}
      </nav>
      <p className="wordmark" aria-hidden="true">{profile.lastName}</p>
    </div>
  )
}
